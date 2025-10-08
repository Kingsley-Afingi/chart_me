"use client";
import { createClient } from "@/authlib/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useGetUser() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  // Fetch user info
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    },
  });

  // Listen to auth changes (sign in/out) and re-fetch
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        // User logged out
        queryClient.setQueryData(["user"], null);
      } else {
        // User logged in
        queryClient.invalidateQueries({ queryKey: ["user"] });
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, queryClient]);

  return {
    user: data ,
    isLoading,
    isError,
    error,
  };
}
