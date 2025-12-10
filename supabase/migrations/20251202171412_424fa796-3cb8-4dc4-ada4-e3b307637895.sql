-- Make images-raw bucket public so images can be displayed
UPDATE storage.buckets SET public = true WHERE id = 'images-raw';

-- Create storage policy for authenticated users to upload their own images
CREATE POLICY "Users can upload their own images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'images-raw' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Create storage policy for public read access
CREATE POLICY "Public read access for images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'images-raw');

-- Create storage policy for users to delete their own images
CREATE POLICY "Users can delete their own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'images-raw' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);