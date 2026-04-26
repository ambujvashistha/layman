import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabaseCredentials = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = hasSupabaseCredentials
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storage: {
          getItem: async (key) => {
            try {
              return await AsyncStorage.getItem(key);
            } catch (e) {
              console.warn("AsyncStorage getItem error:", e);
              return null;
            }
          },
          setItem: async (key, value) => {
            try {
              await AsyncStorage.setItem(key, value);
            } catch (e) {
              console.warn("AsyncStorage setItem error:", e);
            }
          },
          removeItem: async (key) => {
            try {
              await AsyncStorage.removeItem(key);
            } catch (e) {
              console.warn("AsyncStorage removeItem error:", e);
            }
          },
        },
      },
    })
  : null;
