export interface CompanySettings {
  id: string | null;
  office_address: string;
  city: string;
  state: string;
  pincode: string;
  logo_url: string | null;
  registered_address?: string | null;
  registered_city?: string | null;
  registered_state?: string | null;
  registered_pincode?: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
}
