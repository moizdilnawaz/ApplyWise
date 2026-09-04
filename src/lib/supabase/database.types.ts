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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ai_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          error_code: string | null
          id: string
          input_tokens: number | null
          latency_ms: number | null
          model: string
          operation: string
          output_tokens: number | null
          prompt_version: string
          state: Database["public"]["Enums"]["ai_run_state"]
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          model: string
          operation: string
          output_tokens?: number | null
          prompt_version: string
          state?: Database["public"]["Enums"]["ai_run_state"]
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          model?: string
          operation?: string
          output_tokens?: number | null
          prompt_version?: string
          state?: Database["public"]["Enums"]["ai_run_state"]
          user_id?: string
        }
        Relationships: []
      }
      application_events: {
        Row: {
          application_id: string
          created_at: string
          details: Json
          event_at: string | null
          event_type: string
          id: string
          user_id: string
        }
        Insert: {
          application_id: string
          created_at?: string
          details?: Json
          event_at?: string | null
          event_type: string
          id?: string
          user_id: string
        }
        Update: {
          application_id?: string
          created_at?: string
          details?: Json
          event_at?: string | null
          event_type?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_events_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      application_kits: {
        Row: {
          accepted_changes: Json
          cover_letter: string
          created_at: string
          id: string
          interview_questions: Json
          job_id: string
          linkedin_message: string
          recruiter_email: string
          resume_version_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          accepted_changes?: Json
          cover_letter: string
          created_at?: string
          id?: string
          interview_questions?: Json
          job_id: string
          linkedin_message: string
          recruiter_email: string
          resume_version_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_changes?: Json
          cover_letter?: string
          created_at?: string
          id?: string
          interview_questions?: Json
          job_id?: string
          linkedin_message?: string
          recruiter_email?: string
          resume_version_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_kits_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_kits_resume_version_id_fkey"
            columns: ["resume_version_id"]
            isOneToOne: false
            referencedRelation: "resume_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          applied_at: string | null
          created_at: string
          id: string
          job_id: string
          notes: string
          resume_id: string | null
          source: string
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          applied_at?: string | null
          created_at?: string
          id?: string
          job_id: string
          notes?: string
          resume_id?: string | null
          source?: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          applied_at?: string | null
          created_at?: string
          id?: string
          job_id?: string
          notes?: string
          resume_id?: string | null
          source?: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      career_facts: {
        Row: {
          confidence: number
          created_at: string
          detail: string
          id: string
          kind: Database["public"]["Enums"]["fact_kind"]
          label: string
          source_document_id: string | null
          source_excerpt: string
          updated_at: string
          usable: boolean
          user_id: string
          verification_state: Database["public"]["Enums"]["verification_state"]
        }
        Insert: {
          confidence: number
          created_at?: string
          detail: string
          id?: string
          kind: Database["public"]["Enums"]["fact_kind"]
          label: string
          source_document_id?: string | null
          source_excerpt: string
          updated_at?: string
          usable?: boolean
          user_id: string
          verification_state?: Database["public"]["Enums"]["verification_state"]
        }
        Update: {
          confidence?: number
          created_at?: string
          detail?: string
          id?: string
          kind?: Database["public"]["Enums"]["fact_kind"]
          label?: string
          source_document_id?: string | null
          source_excerpt?: string
          updated_at?: string
          usable?: boolean
          user_id?: string
          verification_state?: Database["public"]["Enums"]["verification_state"]
        }
        Relationships: [
          {
            foreignKeyName: "career_facts_source_document_id_fkey"
            columns: ["source_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      consents: {
        Row: {
          created_at: string
          document_version: string
          granted: boolean
          id: string
          kind: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_version: string
          granted: boolean
          id?: string
          kind: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_version?: string
          granted?: boolean
          id?: string
          kind?: string
          user_id?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          byte_size: number
          created_at: string
          filename: string
          id: string
          kind: string
          mime_type: string
          parse_status: string
          sha256: string
          storage_path: string
          user_id: string
        }
        Insert: {
          byte_size: number
          created_at?: string
          filename: string
          id?: string
          kind: string
          mime_type: string
          parse_status?: string
          sha256: string
          storage_path: string
          user_id: string
        }
        Update: {
          byte_size?: number
          created_at?: string
          filename?: string
          id?: string
          kind?: string
          mime_type?: string
          parse_status?: string
          sha256?: string
          storage_path?: string
          user_id?: string
        }
        Relationships: []
      }
      job_analyses: {
        Row: {
          cache_key: string
          cautions: Json
          created_at: string
          id: string
          job_id: string
          model: string
          prompt_version: string
          requirements: Json
          resume_version_id: string | null
          score: number
          score_breakdown: Json
          user_id: string
        }
        Insert: {
          cache_key: string
          cautions?: Json
          created_at?: string
          id?: string
          job_id: string
          model: string
          prompt_version: string
          requirements: Json
          resume_version_id?: string | null
          score: number
          score_breakdown: Json
          user_id: string
        }
        Update: {
          cache_key?: string
          cautions?: Json
          created_at?: string
          id?: string
          job_id?: string
          model?: string
          prompt_version?: string
          requirements?: Json
          resume_version_id?: string | null
          score?: number
          score_breakdown?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analyses_resume_version_fk"
            columns: ["resume_version_id"]
            isOneToOne: false
            referencedRelation: "resume_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_analyses_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          company: string
          created_at: string
          id: string
          location: string
          normalized: Json | null
          raw_description: string
          source_url: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company?: string
          created_at?: string
          id?: string
          location?: string
          normalized?: Json | null
          raw_description: string
          source_url?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company?: string
          created_at?: string
          id?: string
          location?: string
          normalized?: Json | null
          raw_description?: string
          source_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          current_level: string
          full_name: string
          github_url: string
          headline: string
          linkedin_url: string
          onboarding_completed: boolean
          phone: string
          portfolio_url: string
          preferred_locations: string[]
          target_roles: string[]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_level?: string
          full_name?: string
          github_url?: string
          headline?: string
          linkedin_url?: string
          onboarding_completed?: boolean
          phone?: string
          portfolio_url?: string
          preferred_locations?: string[]
          target_roles?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_level?: string
          full_name?: string
          github_url?: string
          headline?: string
          linkedin_url?: string
          onboarding_completed?: boolean
          phone?: string
          portfolio_url?: string
          preferred_locations?: string[]
          target_roles?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      resume_versions: {
        Row: {
          accepted_changes: Json
          content: Json
          created_at: string
          id: string
          job_id: string | null
          resume_id: string
          template: string
          user_id: string
          version: number
        }
        Insert: {
          accepted_changes?: Json
          content: Json
          created_at?: string
          id?: string
          job_id?: string | null
          resume_id: string
          template?: string
          user_id: string
          version: number
        }
        Update: {
          accepted_changes?: Json
          content?: Json
          created_at?: string
          id?: string
          job_id?: string | null
          resume_id?: string
          template?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "resume_versions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resume_versions_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      resumes: {
        Row: {
          created_at: string
          current_version_id: string | null
          id: string
          kind: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_version_id?: string | null
          id?: string
          kind: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_version_id?: string | null
          id?: string
          kind?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resumes_current_version_fk"
            columns: ["current_version_id"]
            isOneToOne: false
            referencedRelation: "resume_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          plan: Database["public"]["Enums"]["plan_code"]
          provider: string
          provider_subscription_id: string | null
          provider_updated_at: string | null
          renews_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          plan?: Database["public"]["Enums"]["plan_code"]
          provider?: string
          provider_subscription_id?: string | null
          provider_updated_at?: string | null
          renews_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          plan?: Database["public"]["Enums"]["plan_code"]
          provider?: string
          provider_subscription_id?: string | null
          provider_updated_at?: string | null
          renews_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tailoring_changes: {
        Row: {
          created_at: string
          decision: string
          edit_count: number
          fact_ids: string[]
          id: string
          original_text: string
          proposed_text: string
          rationale: string
          section: string
          session_id: string
          updated_at: string
          user_id: string
          user_text: string | null
          validated: boolean
          validation_errors: Json
        }
        Insert: {
          created_at?: string
          decision?: string
          edit_count?: number
          fact_ids: string[]
          id?: string
          original_text: string
          proposed_text: string
          rationale: string
          section: string
          session_id: string
          updated_at?: string
          user_id: string
          user_text?: string | null
          validated?: boolean
          validation_errors?: Json
        }
        Update: {
          created_at?: string
          decision?: string
          edit_count?: number
          fact_ids?: string[]
          id?: string
          original_text?: string
          proposed_text?: string
          rationale?: string
          section?: string
          session_id?: string
          updated_at?: string
          user_id?: string
          user_text?: string | null
          validated?: boolean
          validation_errors?: Json
        }
        Relationships: [
          {
            foreignKeyName: "tailoring_changes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "tailoring_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      tailoring_sessions: {
        Row: {
          created_at: string
          fact_set_hash: string
          id: string
          job_id: string
          model: string
          prompt_version: string
          source_resume_version_id: string | null
          state: string
          updated_at: string
          user_id: string
          validation_version: string
        }
        Insert: {
          created_at?: string
          fact_set_hash: string
          id?: string
          job_id: string
          model: string
          prompt_version: string
          source_resume_version_id?: string | null
          state?: string
          updated_at?: string
          user_id: string
          validation_version?: string
        }
        Update: {
          created_at?: string
          fact_set_hash?: string
          id?: string
          job_id?: string
          model?: string
          prompt_version?: string
          source_resume_version_id?: string | null
          state?: string
          updated_at?: string
          user_id?: string
          validation_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "tailoring_sessions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tailoring_sessions_source_resume_version_id_fkey"
            columns: ["source_resume_version_id"]
            isOneToOne: false
            referencedRelation: "resume_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_ledger: {
        Row: {
          ai_run_id: string | null
          created_at: string
          id: string
          operation: string
          reason: string
          units: number
          user_id: string
        }
        Insert: {
          ai_run_id?: string | null
          created_at?: string
          id?: string
          operation: string
          reason: string
          units: number
          user_id: string
        }
        Update: {
          ai_run_id?: string | null
          created_at?: string
          id?: string
          operation?: string
          reason?: string
          units?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_ledger_ai_run_id_fkey"
            columns: ["ai_run_id"]
            isOneToOne: false
            referencedRelation: "ai_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          approval_gate: boolean
          product_notifications: boolean
          truth_guard: boolean
          updated_at: string
          user_id: string
          weekly_digest: boolean
          writing_style: string
        }
        Insert: {
          approval_gate?: boolean
          product_notifications?: boolean
          truth_guard?: boolean
          updated_at?: string
          user_id: string
          weekly_digest?: boolean
          writing_style?: string
        }
        Update: {
          approval_gate?: boolean
          product_notifications?: boolean
          truth_guard?: boolean
          updated_at?: string
          user_id?: string
          weekly_digest?: boolean
          writing_style?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          created_at: string
          error: string | null
          event_name: string
          id: string
          payload_sha256: string
          processed_at: string | null
          provider: string
          provider_event_id: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          event_name: string
          id?: string
          payload_sha256: string
          processed_at?: string | null
          provider: string
          provider_event_id: string
        }
        Update: {
          created_at?: string
          error?: string | null
          event_name?: string
          id?: string
          payload_sha256?: string
          processed_at?: string | null
          provider?: string
          provider_event_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      fail_ai_run_and_refund: {
        Args: {
          requested_error_code: string
          requested_latency_ms: number
          requested_user_id: string
          run_id: string
        }
        Returns: undefined
      }
      log_application_atomic: {
        Args: {
          requested_job_id: string
          requested_status: Database["public"]["Enums"]["application_status"]
          requested_user_id: string
        }
        Returns: {
          id: string
          status: Database["public"]["Enums"]["application_status"]
        }[]
      }
      refund_usage: {
        Args: { requested_user_id: string; run_id: string }
        Returns: undefined
      }
      reserve_usage: {
        Args: {
          requested_operation: string
          requested_user_id: string
          run_id: string
        }
        Returns: boolean
      }
      update_application_atomic: {
        Args: {
          requested_application_id: string
          requested_event_at?: string
          requested_event_note?: string
          requested_event_type?: string
          requested_notes?: string
          requested_status?: Database["public"]["Enums"]["application_status"]
          requested_user_id: string
        }
        Returns: Json
      }
    }
    Enums: {
      ai_run_state: "queued" | "running" | "completed" | "failed"
      application_status:
        | "interested"
        | "tailoring"
        | "applied"
        | "screening"
        | "interview"
        | "offer"
        | "rejected"
        | "archived"
      fact_kind:
        | "employment"
        | "education"
        | "project"
        | "skill"
        | "certification"
        | "achievement"
      plan_code: "free" | "pro" | "founding"
      verification_state: "pending" | "verified" | "rejected"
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
    Enums: {
      ai_run_state: ["queued", "running", "completed", "failed"],
      application_status: [
        "interested",
        "tailoring",
        "applied",
        "screening",
        "interview",
        "offer",
        "rejected",
        "archived",
      ],
      fact_kind: [
        "employment",
        "education",
        "project",
        "skill",
        "certification",
        "achievement",
      ],
      plan_code: ["free", "pro", "founding"],
      verification_state: ["pending", "verified", "rejected"],
    },
  },
} as const
