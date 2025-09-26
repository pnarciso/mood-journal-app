console.log("Supabase URL:", import.meta.env.VITE_SUPABASE_URL);
console.log("Supabase anon key (first 10 chars):", import.meta.env.VITE_SUPABASE_ANON_KEY?.slice(0, 10));


import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Basic guards help catch misconfigured env early:
if (!supabaseUrl) throw new Error('Missing VITE_SUPABASE_URL');
if (!supabaseAnonKey) throw new Error('Missing VITE_SUPABASE_ANON_KEY');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
