
import {
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabaseClient";
import { AuthContext } from "./AuthContextStore";

const ADMIN_USER_ID = import.meta.env.VITE_ADMIN_USER_ID;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore and monitor authentication
  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setUser(session?.user ?? null);
        }
      }
    );

    async function initialize() {
      const { data, error } =
        await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error(error.message);
      }

      setUser(data?.session?.user ?? null);
      setLoading(false);
    }

    initialize();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Verify administrator profile
  useEffect(() => {
    let mounted = true;

    async function loadProfile() {
      if (!user) {
        setProfile(null);
        return;
      }

      if (!ADMIN_USER_ID || user.id !== ADMIN_USER_ID) {
        setProfile(null);
        await supabase.auth.signOut();
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("id", user.id)
        .maybeSingle();

      if (!mounted) return;

      if (error || !data) {
        setProfile(null);

        if (error) {
          console.error("Profile verification failed:", error.message);
        }

        await supabase.auth.signOut();
        return;
      }

      setProfile(data);
    }

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [user]);

  // Administrator login
  const signIn = async (email, password) => {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (error) return { error };

    if (!ADMIN_USER_ID || !data.user || data.user.id !== ADMIN_USER_ID) {
      await supabase.auth.signOut();

      return {
        error: new Error(
          "You are not authorized to access the Admin Panel."
        ),
      };
    }

    const { data: admin, error: profileError } =
      await supabase
        .from("profiles")
        .select("id")
        .eq("id", data.user.id)
        .maybeSingle();

    if (profileError || !admin) {
      await supabase.auth.signOut();

      return {
        error: new Error(
          "You are not authorized to access the Admin Panel."
        ),
      };
    }

    return { error: null };
  };

  // Administrator logout
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (!error) {
      setUser(null);
      setProfile(null);
    }

    return { error };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

