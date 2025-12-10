export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      images: {
        Row: {
          created_at: string
          file_size: number | null
          id: string
          mime_type: string | null
          processed_image_url: string | null
          raw_image_url: string
          user_id: string
        }
        Insert: {
          created_at?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          processed_image_url?: string | null
          raw_image_url: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          processed_image_url?: string | null
          raw_image_url?: string
          user_id?: string
        }
        Relationships: []
      }
      metadata_inputs: {
        Row: {
          created_at: string
          id: string
          image_id: string
          location_lat: number | null
          location_lng: number | null
          location_name: string | null
          measurement_date: string | null
          ndvi_value: number | null
          notes: string | null
          pasture_height_cm: number | null
          weather_condition: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          image_id: string
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          measurement_date?: string | null
          ndvi_value?: number | null
          notes?: string | null
          pasture_height_cm?: number | null
          weather_condition?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          image_id?: string
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          measurement_date?: string | null
          ndvi_value?: number | null
          notes?: string | null
          pasture_height_cm?: number | null
          weather_condition?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "metadata_inputs_image_id_fkey"
            columns: ["image_id"]
            isOneToOne: false
            referencedRelation: "images"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_validation: {
        Row: {
          actual_dry_clover_g: number | null
          actual_dry_dead_g: number | null
          actual_dry_green_g: number | null
          actual_dry_total_g: number | null
          actual_gdm_g: number | null
          id: string
          prediction_id: string
          validated_at: string
          validation_notes: string | null
        }
        Insert: {
          actual_dry_clover_g?: number | null
          actual_dry_dead_g?: number | null
          actual_dry_green_g?: number | null
          actual_dry_total_g?: number | null
          actual_gdm_g?: number | null
          id?: string
          prediction_id: string
          validated_at?: string
          validation_notes?: string | null
        }
        Update: {
          actual_dry_clover_g?: number | null
          actual_dry_dead_g?: number | null
          actual_dry_green_g?: number | null
          actual_dry_total_g?: number | null
          actual_gdm_g?: number | null
          id?: string
          prediction_id?: string
          validated_at?: string
          validation_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prediction_validation_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          confidence_score: number | null
          created_at: string
          dry_clover_g: number | null
          dry_dead_g: number | null
          dry_green_g: number | null
          dry_total_g: number | null
          gdm_g: number | null
          id: string
          image_id: string
          metadata_input_id: string | null
          model_version: string | null
          processing_time_ms: number | null
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string
          dry_clover_g?: number | null
          dry_dead_g?: number | null
          dry_green_g?: number | null
          dry_total_g?: number | null
          gdm_g?: number | null
          id?: string
          image_id: string
          metadata_input_id?: string | null
          model_version?: string | null
          processing_time_ms?: number | null
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          dry_clover_g?: number | null
          dry_dead_g?: number | null
          dry_green_g?: number | null
          dry_total_g?: number | null
          gdm_g?: number | null
          id?: string
          image_id?: string
          metadata_input_id?: string | null
          model_version?: string | null
          processing_time_ms?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "predictions_image_id_fkey"
            columns: ["image_id"]
            isOneToOne: false
            referencedRelation: "images"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "predictions_metadata_input_id_fkey"
            columns: ["metadata_input_id"]
            isOneToOne: false
            referencedRelation: "metadata_inputs"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          organization: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id?: string
          organization?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          organization?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
