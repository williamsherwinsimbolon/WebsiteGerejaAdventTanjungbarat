import { createClient } from '@supabase/supabase-js';

const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};

const supabaseUrl = env.VITE_SUPABASE_URL || '';
const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = (typeof window !== 'undefined' && isSupabaseConfigured)
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;
