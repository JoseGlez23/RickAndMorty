// src/supabase/supabaseClient.ts
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://giyrkjzwmkhetajpudce.supabase.co"; // <- reemplaza
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpeXJranp3bWtoZXRhanB1ZGNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5NTc4MDUsImV4cCI6MjA3NDUzMzgwNX0.Hwe2B-ZG_Tvcto7NG1AnBGDevOfu-e_nX0lVWBnUERQ"; // <- reemplaza

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
