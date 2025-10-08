// "use client";

// import { useQuery } from "@tanstack/react-query";
// import { supabase } from "@/lib/supabaseClient";

// export function useCurrentUser() {
//   return useQuery({
//     queryKey: ["currentUser"],
//     queryFn: async () => {
//       const { data, error } = await supabase.auth.getUser();
//       if (error) throw error;
//       return data.user;
//     },
//     staleTime: Infinity, // don’t refetch unnecessarily
//   });
// }
