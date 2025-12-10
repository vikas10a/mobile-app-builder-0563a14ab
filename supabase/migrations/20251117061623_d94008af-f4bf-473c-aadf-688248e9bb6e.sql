-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  organization TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create images table
CREATE TABLE public.images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  raw_image_url TEXT NOT NULL,
  processed_image_url TEXT,
  file_size INTEGER,
  mime_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on images
ALTER TABLE public.images ENABLE ROW LEVEL SECURITY;

-- Images RLS policies
CREATE POLICY "Users can view their own images"
  ON public.images FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own images"
  ON public.images FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own images"
  ON public.images FOR DELETE
  USING (auth.uid() = user_id);

-- Create metadata_inputs table
CREATE TABLE public.metadata_inputs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  image_id UUID NOT NULL REFERENCES public.images(id) ON DELETE CASCADE,
  ndvi_value DECIMAL(4,3),
  pasture_height_cm DECIMAL(6,2),
  location_name TEXT,
  location_lat DECIMAL(10,8),
  location_lng DECIMAL(11,8),
  measurement_date DATE,
  weather_condition TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on metadata_inputs
ALTER TABLE public.metadata_inputs ENABLE ROW LEVEL SECURITY;

-- Metadata inputs RLS policies (via images table)
CREATE POLICY "Users can view their own metadata"
  ON public.metadata_inputs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.images
      WHERE images.id = metadata_inputs.image_id
      AND images.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own metadata"
  ON public.metadata_inputs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.images
      WHERE images.id = metadata_inputs.image_id
      AND images.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own metadata"
  ON public.metadata_inputs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.images
      WHERE images.id = metadata_inputs.image_id
      AND images.user_id = auth.uid()
    )
  );

-- Create predictions table
CREATE TABLE public.predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  image_id UUID NOT NULL REFERENCES public.images(id) ON DELETE CASCADE,
  metadata_input_id UUID REFERENCES public.metadata_inputs(id) ON DELETE SET NULL,
  dry_green_g DECIMAL(10,2),
  dry_dead_g DECIMAL(10,2),
  dry_clover_g DECIMAL(10,2),
  gdm_g DECIMAL(10,2),
  dry_total_g DECIMAL(10,2),
  confidence_score DECIMAL(5,4),
  model_version TEXT,
  processing_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on predictions
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

-- Predictions RLS policies (via images table)
CREATE POLICY "Users can view their own predictions"
  ON public.predictions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.images
      WHERE images.id = predictions.image_id
      AND images.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own predictions"
  ON public.predictions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.images
      WHERE images.id = predictions.image_id
      AND images.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own predictions"
  ON public.predictions FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.images
      WHERE images.id = predictions.image_id
      AND images.user_id = auth.uid()
    )
  );

-- Create prediction_validation table
CREATE TABLE public.prediction_validation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  prediction_id UUID NOT NULL REFERENCES public.predictions(id) ON DELETE CASCADE,
  actual_dry_green_g DECIMAL(10,2),
  actual_dry_dead_g DECIMAL(10,2),
  actual_dry_clover_g DECIMAL(10,2),
  actual_gdm_g DECIMAL(10,2),
  actual_dry_total_g DECIMAL(10,2),
  validation_notes TEXT,
  validated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on prediction_validation
ALTER TABLE public.prediction_validation ENABLE ROW LEVEL SECURITY;

-- Validation RLS policies (via predictions and images)
CREATE POLICY "Users can view their own validations"
  ON public.prediction_validation FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.predictions
      JOIN public.images ON images.id = predictions.image_id
      WHERE predictions.id = prediction_validation.prediction_id
      AND images.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own validations"
  ON public.prediction_validation FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.predictions
      JOIN public.images ON images.id = predictions.image_id
      WHERE predictions.id = prediction_validation.prediction_id
      AND images.user_id = auth.uid()
    )
  );

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name'
  );
  RETURN new;
END;
$$;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to profiles table
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage buckets for images
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('images-raw', 'images-raw', false),
  ('images-processed', 'images-processed', false);

-- Storage RLS policies for raw images
CREATE POLICY "Users can view their own raw images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'images-raw' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can upload their own raw images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'images-raw' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own raw images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'images-raw' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage RLS policies for processed images
CREATE POLICY "Users can view their own processed images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'images-processed' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can upload their own processed images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'images-processed' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own processed images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'images-processed' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );