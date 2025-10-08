// "use client";

// import { useEffect } from "react";
// import { useQuery, useQueryClient } from "@tanstack/react-query";
// import { supabase } from "@/lib/supabaseClient";
// import { Message } from "@/types/types";

// export function useMessages(customerId: string | null) {
//   const queryClient = useQueryClient();

//   // ✅ Always call useQuery
//   const query = useQuery({
//     queryKey: ["messages", customerId],
//     queryFn: async () => {
//       if (!customerId) return [];
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", customerId)
//         .order("created_at", { ascending: true });
//       if (error) throw error;
//       return data as Message[];
//     },
//     enabled: !!customerId, // only runs if we have a customer
//     initialData: [],       // prevents undefined state
//   });

//   // ✅ Always call useEffect, but check inside
//   useEffect(() => {
//     if (!customerId) return;

//     const channel = supabase
//       .channel(`messages-${customerId}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "INSERT",
//           schema: "public",
//           table: "messages",
//           filter: `customer_id=eq.${customerId}`,
//         },
//         (payload) => {
//           queryClient.setQueryData<Message[]>(["messages", customerId], (old = []) => {
//             if (old.some((m) => m.id === payload.new.id)) return old;
//             return [...old, payload.new as Message];
//           });
//         }
//       )
//       .subscribe();

//     return () => {
//       supabase.removeChannel(channel).catch(() => {});
//     };
//   }, [customerId, queryClient]);

//   return query;
// }
