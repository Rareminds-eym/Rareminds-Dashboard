export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      blog_posts: {
        Row: {
          category: string
          content: string
          created_at: string
          excerpt: string
          featured_image: string
          alt_image: string
          id: string
          meta_description: string
          meta_title: string
          slug: string
          subcategory: string
          tags: string[]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          excerpt: string
          featured_image: string
          alt_image: string
          id?: string
          meta_description: string
          meta_title: string
          slug: string
          subcategory: string
          tags: string[]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          excerpt?: string
          featured_image?: string
          alt_image?: string
          id?: string
          meta_description?: string
          meta_title?: string
          slug?: string
          subcategory?: string
          tags?: string[]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      blogs_draft: {
        Row: {
          category: string
          content: string
          created_at: string
          excerpt: string
          featured_image: string
          alt_image: string
          id: number
          meta_description: string
          meta_title: string
          publish_date: string | null
          slug: string
          subcategory: string
          tags: string[]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          excerpt: string
          featured_image: string
          alt_image: string
          id?: number
          meta_description: string
          meta_title: string
          publish_date?: string | null
          slug: string
          subcategory: string
          tags: string[]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          excerpt?: string
          featured_image?: string
          alt_image?: string
          id?: number
          meta_description?: string
          meta_title?: string
          publish_date?: string | null
          slug?: string
          subcategory?: string
          tags?: string[]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      company_settings: {
        Row: {
          id: string
          office_address: string
          city: string
          state: string
          pincode: string
          logo_url: string | null
          registered_address: string | null
          registered_city: string | null
          registered_state: string | null
          registered_pincode: string | null
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          office_address: string
          city: string
          state: string
          pincode: string
          logo_url?: string | null
          registered_address?: string | null
          registered_city?: string | null
          registered_state?: string | null
          registered_pincode?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          office_address?: string
          city?: string
          state?: string
          pincode?: string
          logo_url?: string | null
          registered_address?: string | null
          registered_city?: string | null
          registered_state?: string | null
          registered_pincode?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      entity_sections: {
        Row: {
          id: string
          entity_type: 'event' | 'program'
          entity_id: string
          section_key: 'hero' | 'about' | 'highlights' | 'agenda' | 'gallery' | 'speakers' | 'stats' | 'features' | 'testimonials' | 'faq' | 'cta'
          content_type: 'text' | 'list' | 'stats' | 'cards' | 'gallery' | 'faq'
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          entity_type: 'event' | 'program'
          entity_id: string
          section_key: 'hero' | 'about' | 'highlights' | 'agenda' | 'gallery' | 'speakers' | 'stats' | 'features' | 'testimonials' | 'faq' | 'cta'
          content_type?: 'text' | 'list' | 'stats' | 'cards' | 'gallery' | 'faq'
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          entity_type?: 'event' | 'program'
          entity_id?: string
          section_key?: 'hero' | 'about' | 'highlights' | 'agenda' | 'gallery' | 'speakers' | 'stats' | 'features' | 'testimonials' | 'faq' | 'cta'
          content_type?: 'text' | 'list' | 'stats' | 'cards' | 'gallery' | 'faq'
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          id: string
          created_by: string
          title: string
          event_date: string
          event_time: string | null
          duration: number
          category: 'Workshop' | 'Webinar' | 'Seminar' | 'Conference' | 'Training' | 'Bootcamp' | 'Hackathon' | 'Other'
          price: number | null
          event_type: 'paid' | 'free'
          registration_deadline: string | null
          status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
          is_physical: boolean
          slug: string
          form_id: string | null
          content_metadata: Json
          media_metadata: Json
          organizer_metadata: Json
          location_metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_by: string
          title: string
          event_date: string
          event_time?: string | null
          duration?: number
          category: 'Workshop' | 'Webinar' | 'Seminar' | 'Conference' | 'Training' | 'Bootcamp' | 'Hackathon' | 'Other'
          price?: number | null
          event_type?: 'paid' | 'free'
          registration_deadline?: string | null
          status?: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
          is_physical?: boolean
          slug?: string
          form_id?: string | null
          content_metadata?: Json
          media_metadata?: Json
          organizer_metadata?: Json
          location_metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          created_by?: string
          title?: string
          event_date?: string
          event_time?: string | null
          duration?: number
          category?: 'Workshop' | 'Webinar' | 'Seminar' | 'Conference' | 'Training' | 'Bootcamp' | 'Hackathon' | 'Other'
          price?: number | null
          event_type?: 'paid' | 'free'
          registration_deadline?: string | null
          status?: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
          is_physical?: boolean
          slug?: string
          form_id?: string | null
          content_metadata?: Json
          media_metadata?: Json
          organizer_metadata?: Json
          location_metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      section_contents: {
        Row: {
          id: string
          entity_section_id: string
          title: string | null
          preamble: string | null
          content: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          entity_section_id: string
          title?: string | null
          preamble?: string | null
          content?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          entity_section_id?: string
          title?: string | null
          preamble?: string | null
          content?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "section_contents_entity_section_id_fkey"
            columns: ["entity_section_id"]
            isOneToOne: true
            referencedRelation: "entity_sections"
            referencedColumns: ["id"]
          }
        ]
      }
      programs: {
        Row: {
          id: string
          title: string
          slug: string
          program_type: string
          location: string
          date: string
          status: string
          image_url: string
          banner_url: { desktop: string | null; mobile: string | null } | null
          short_description: string
          hero_title: string
          hero_description: string
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          program_type?: string
          location?: string
          date?: string
          status?: string
          image_url?: string
          banner_url?: { desktop: string | null; mobile: string | null } | null
          short_description?: string
          hero_title?: string
          hero_description?: string
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          program_type?: string
          location?: string
          date?: string
          status?: string
          image_url?: string
          banner_url?: { desktop: string | null; mobile: string | null } | null
          hero_title?: string
          hero_description?: string
          short_description?: string
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      program_sections: {
        Row: {
          id: string
          program_id: string
          section_key: Database["public"]["Enums"]["section_key_type"]
          content_type: string
          title: string | null
          preamble: string | null
          content: Json
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          program_id: string
          section_key: Database["public"]["Enums"]["section_key_type"]
          content_type?: string
          title?: string | null
          preamble?: string | null
          content?: Json
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          program_id?: string
          section_key?: Database["public"]["Enums"]["section_key_type"]
          content_type?: string
          title?: string | null
          preamble?: string | null
          content?: Json
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_sections_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          }
        ]
      }
      project_posts: {
        Row: {
          id: string
          user_id: string
          title: string
          featured_image: string | null
          meta_title: string
          meta_description: string
          slug: string
          videos_url: string[] | null
          project_tags: string | null
          content_json: Json | null
          conclusion: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          featured_image?: string | null
          meta_title: string
          meta_description: string
          slug: string
          videos_url?: string[] | null
          project_tags?: string | null
          content_json?: Json | null
          conclusion?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          featured_image?: string | null
          meta_title?: string
          meta_description?: string
          slug?: string
          videos_url?: string[] | null
          project_tags?: string | null
          content_json?: Json | null
          conclusion?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: 'editor' | 'owner'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: 'editor' | 'owner'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: 'editor' | 'owner'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      gallery_sectors: {
        Row: {
          id: string
          slug: string
          title: string
          group_name: string
          description: string | null
          card_image_url: string | null
          parent_path: string
          gallery_path: string
          topic_options: string[]
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          group_name: string
          description?: string | null
          card_image_url?: string | null
          parent_path: string
          gallery_path: string
          topic_options?: string[]
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          group_name?: string
          description?: string | null
          card_image_url?: string | null
          parent_path?: string
          gallery_path?: string
          topic_options?: string[]
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          id: string
          media_type: string
          title: string
          caption: string | null
          alt_text: string | null
          image_url: string | null
          video_url: string | null
          thumbnail_url: string | null
          video_provider: string | null
          subtitles_url: string | null
          duration_seconds: number | null
          event_name: string | null
          event_date: string | null
          event_year: number | null
          program: string | null
          institution_type: string | null
          organization_name: string | null
          location: string | null
          status: string
          show_in_central_gallery: boolean
          central_clearance_status: string | null
          central_clearance_expires_at: string | null
          published_at: string | null
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          media_type: string
          title: string
          caption?: string | null
          alt_text?: string | null
          image_url?: string | null
          video_url?: string | null
          thumbnail_url?: string | null
          video_provider?: string | null
          subtitles_url?: string | null
          duration_seconds?: number | null
          event_name?: string | null
          event_date?: string | null
          event_year?: number | null
          program?: string | null
          institution_type?: string | null
          organization_name?: string | null
          location?: string | null
          status?: string
          show_in_central_gallery?: boolean
          central_clearance_status?: string | null
          central_clearance_expires_at?: string | null
          published_at?: string | null
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          media_type?: string
          title?: string
          caption?: string | null
          alt_text?: string | null
          image_url?: string | null
          video_url?: string | null
          thumbnail_url?: string | null
          video_provider?: string | null
          subtitles_url?: string | null
          duration_seconds?: number | null
          event_name?: string | null
          event_date?: string | null
          event_year?: number | null
          program?: string | null
          institution_type?: string | null
          organization_name?: string | null
          location?: string | null
          status?: string
          show_in_central_gallery?: boolean
          central_clearance_status?: string | null
          central_clearance_expires_at?: string | null
          published_at?: string | null
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      gallery_item_sectors: {
        Row: {
          item_id: string
          sector_id: string
          topics: string[]
          sort_order: number
          is_featured: boolean
          clearance_status: string
          clearance_scope: string | null
          clearance_expires_at: string | null
          clearance_reviewer: string | null
          clearance_evidence_ref: string | null
          revoked_at: string | null
          assigned_at: string
          updated_at: string
        }
        Insert: {
          item_id: string
          sector_id: string
          topics?: string[]
          sort_order?: number
          is_featured?: boolean
          clearance_status?: string
          clearance_scope?: string | null
          clearance_expires_at?: string | null
          clearance_reviewer?: string | null
          clearance_evidence_ref?: string | null
          revoked_at?: string | null
          assigned_at?: string
          updated_at?: string
        }
        Update: {
          item_id?: string
          sector_id?: string
          topics?: string[]
          sort_order?: number
          is_featured?: boolean
          clearance_status?: string
          clearance_scope?: string | null
          clearance_expires_at?: string | null
          clearance_reviewer?: string | null
          clearance_evidence_ref?: string | null
          revoked_at?: string | null
          assigned_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_item_sectors_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "gallery_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_item_sectors_sector_id_fkey"
            columns: ["sector_id"]
            isOneToOne: false
            referencedRelation: "gallery_sectors"
            referencedColumns: ["id"]
          }
        ]
      }
      gallery_audit_logs: {
        Row: {
          id: string
          item_id: string
          actor_id: string | null
          action: string
          change_details: Json
          created_at: string
        }
        Insert: {
          id?: string
          item_id: string
          actor_id?: string | null
          action: string
          change_details?: Json
          created_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          actor_id?: string | null
          action?: string
          change_details?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_audit_logs_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "gallery_items"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      section_key_type:
      | "introduction"
      | "about"
      | "modules"
      | "approaches"
      | "impact"
      | "strategic_alignment"
      | "conclusion"
      | "header"
      | "course_enrollment"
      | "program_delivery"
      | "intervention"
      | "video"
      entity_section_key_enum: 'hero' | 'about' | 'highlights' | 'agenda' | 'gallery' | 'speakers' | 'stats' | 'features' | 'testimonials' | 'faq' | 'cta'
      entity_type_enum: 'event' | 'program'
      event_category_enum: 'Workshop' | 'Webinar' | 'Seminar' | 'Conference' | 'Training' | 'Bootcamp' | 'Hackathon' | 'Other'
      event_status_enum: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
      event_type_enum: 'paid' | 'free'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
  | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
  ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
  : never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
  | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
  ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
  | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
  ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
  | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
  ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
  : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
  | keyof DefaultSchema["CompositeTypes"]
  | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
  ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
  : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  public: {
    Enums: {
      section_key_type: [
        "introduction",
        "about",
        "modules",
        "approaches",
        "impact",
        "strategic_alignment",
        "conclusion",
        "header",
        "course_enrollment",
        "program_delivery",
        "intervention",
        "video"
      ] as const,
      entity_section_key_enum: ['hero', 'about', 'highlights', 'agenda', 'gallery', 'speakers', 'stats', 'features', 'testimonials', 'faq', 'cta'],
      entity_type_enum: ['event', 'program'],
      event_category_enum: ['Workshop', 'Webinar', 'Seminar', 'Conference', 'Training', 'Bootcamp', 'Hackathon', 'Other'],
      event_status_enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      event_type_enum: ['paid', 'free'],
  
    },
  },
} as const
