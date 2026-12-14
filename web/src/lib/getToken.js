import { supabase } from './supabase';

export async function getToken() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error(error);
    return null;
  }

  const token = data.session?.access_token;


  return token;
}