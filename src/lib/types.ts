export type UserRole = "admin" | "manager";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  location: string;
  created_at: string;
  updated_at: string;
}

export interface CommissaryOrder {
  id: string;
  user_id: string;
  location: string;
  items: OrderItem[];
  status: "pending" | "confirmed" | "fulfilled" | "cancelled";
  notes: string | null;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, "full_name" | "location">;
}

export interface OrderItem {
  name: string;
  quantity: number;
  unit: string;
  notes?: string;
}

export interface GoogleReview {
  id: string;
  user_id: string;
  location: string;
  reviewer_name: string;
  rating: number;
  review_text: string;
  platform: "google" | "yelp" | "tripadvisor";
  submitted_at: string;
  created_at: string;
  profiles?: Pick<Profile, "full_name">;
}

export interface UploadedFile {
  id: string;
  user_id: string;
  location: string;
  name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  description: string | null;
  created_at: string;
  profiles?: Pick<Profile, "full_name">;
}
