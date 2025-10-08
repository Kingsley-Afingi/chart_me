// "use client";

// import { useEffect, useRef, useState } from "react";
// import { supabase } from "../../lib/supabaseClient";
// import MessageList from "../../components/MessageList";
// import MessageInput from "../../components/MessageInput";
// import { Message } from "@/types/types";

// export default function AdminPage() {
//   const [conversations, setConversations] = useState<string[]>([]);
//   const [activeCustomer, setActiveCustomer] = useState<string | null>(null);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [meId] = useState<string>("admin");

//   const activeCustomerRef = useRef<string | null>(activeCustomer);
//   useEffect(() => {
//     activeCustomerRef.current = activeCustomer;
//   }, [activeCustomer]);

//   // load conversation list and subscribe to new messages (adds new customer ids)
//   useEffect(() => {
//     let isMounted = true;

//     async function loadConversations() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("customer_id")
//         .order("created_at", { ascending: false });

//       if (error) {
//         console.error("Error loading conversations", error);
//         return;
//       }
//       if (!isMounted) return;
//       const ids = Array.from(new Set((data || []).map((d: any) => d.customer_id)));
//       setConversations(ids);
//       if (!activeCustomer && ids.length) setActiveCustomer(ids[0]);
//     }

//     loadConversations();

//     // subscribe to any new messages (to update conversation list)
//     const convChannel = supabase
//       .channel("admin-conversations")
//       .on(
//         "postgres_changes",
//         { event: "INSERT", schema: "public", table: "messages" },
//         (payload) => {
//           const cid = payload.new.customer_id;
//           setConversations((prev) => (prev.includes(cid) ? prev : [cid, ...prev]));
//         }
//       )
//       .subscribe();

//     return () => {
//       isMounted = false;
//       supabase.removeChannel(convChannel).catch(() => {});
//     };
//   }, [activeCustomer]);

//   // load messages for active customer and subscribe to them
//   useEffect(() => {
//     if (!activeCustomer) {
//       setMessages([]);
//       return;
//     }

//     let isMounted = true;
//     let channelRef: any = null;

//     async function loadMessages() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", activeCustomer)
//         .order("created_at", { ascending: true });

//       if (!error && isMounted) setMessages((data as Message[]) || []);
//       if (error) console.error("Error loading messages for", activeCustomer, error);

//       // subscribe to this customer's future messages
//       // inside useEffect for loading messages
// channelRef = supabase
//   .channel(`admin-messages-${activeCustomer}`)
//   .on(
//     "postgres_changes",
//     {
//       event: "INSERT",
//       schema: "public",
//       table: "messages",
//       filter: `customer_id=eq.${activeCustomer}`,
//     },
//     (payload) => {
//       const newMsg = payload.new as Message;
//       setMessages((prev) => {
//         // ✅ avoid duplicates by checking if message already exists
//         if (prev.some((m) => m.id === newMsg.id)) return prev;
//         return [...prev, newMsg];
//       });
//     }
//   )
//   .subscribe();

//     }

//     loadMessages();

//     return () => {
//       isMounted = false;
//       if (channelRef) supabase.removeChannel(channelRef).catch(() => {});
//     };
//   }, [activeCustomer]);

//   const handleSend = async (content: string) => {
//     if (!activeCustomer) return;
//     const payload = {
//       customer_id: activeCustomer,
//       sender_id: meId,
//       sender_role: "admin",
//       content,
//     };
//     const { error } = await supabase.from("messages").insert([payload]);
//     if (error) {
//       console.error("Admin send error:", error);
//     }
//   };

//   return (
//     <div className="flex h-screen w-[600px] mx-auto border">
//       <aside className="w-1/4 border-r p-4">
//         <h2 className="font-bold mb-4">Conversations</h2>
//         {conversations.length === 0 && <div className="text-gray-400">No conversations</div>}
//         <ul>
//           {conversations.map((cid) => (
//             <li
//               key={cid}
//               className={`p-2 cursor-pointer ${cid === activeCustomer ? "bg-gray-200" : ""}`}
//               onClick={() => setActiveCustomer(cid)}
//             >
//               {cid}
//             </li>
//           ))}
//         </ul>
//       </aside>

//       <main className="flex-1 flex flex-col">
//         <div className="flex-1 p-4 overflow-y-auto">
//           {activeCustomer ? (
//             <MessageList messages={messages} meId={meId} />
//           ) : (
//             <div className="text-gray-400">Select a conversation</div>
//           )}
//         </div>

//         {activeCustomer && (
//           <div className="border-t p-4">
//             <MessageInput onSend={handleSend} />
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }



// "use client";

// import { useEffect, useState, useRef } from "react";
// import { supabase } from "../../lib/supabaseClient";
// import MessageList from "../../components/MessageList";
// import MessageInput from "../../components/MessageInput";

// interface Message {
//   id: string;
//   customer_id: string;
//   sender_id: string;
//   sender_role: string;
//   content: string;
//   created_at: string;
// }

// export default function AdminPage() {
//   const [conversations, setConversations] = useState<string[]>([]);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [activeCustomer, setActiveCustomer] = useState<string | null>(null);
//   const [userMap, setUserMap] = useState<{ [id: string]: string }>({});
//   const messageChannelRef = useRef<any>(null);

//   // 🧠 Load all unique conversations (distinct customer_id)
//   useEffect(() => {
//     async function loadConversations() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("customer_id")
//         .order("created_at", { ascending: false });

//       if (error) {
//         console.error("❌ Error loading conversations:", error);
//         return;
//       }

//       const ids = Array.from(new Set(data.map((m) => m.customer_id)));
//       setConversations(ids);

//       // Optional: fetch user info (if available)
//       try {
//         const res = await fetch("/api/users");
//         const json = await res.json();

//         const map: Record<string, string> = {};
//         json.users?.forEach((u: any) => {
//           map[u.id] = u.user_metadata?.name || u.email || "Unknown User";
//         });
//         setUserMap(map);
//       } catch (err) {
//         console.warn("Skipping user map fetch (not required).");
//       }
//     }

//     loadConversations();

//     // 🧩 Real-time listener for new messages (adds new conversations automatically)
//     const conversationChannel = supabase
//       .channel("admin-conversations")
//       .on(
//         "postgres_changes",
//         { event: "INSERT", schema: "public", table: "messages" },
//         (payload) => {
//           const newCustomerId = payload.new.customer_id;
//           setConversations((prev) =>
//             prev.includes(newCustomerId) ? prev : [newCustomerId, ...prev]
//           );
//         }
//       )
//       .subscribe();

//     return () => {
//       supabase.removeChannel(conversationChannel);
//     };
//   }, []);

//   // 🧠 Load all messages for selected customer
//   useEffect(() => {
//     if (!activeCustomer) return;
//     let isMounted = true;

//     async function loadMessages() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", activeCustomer)
//         .order("created_at", { ascending: true });

//       if (error) {
//         console.error("❌ Error loading messages:", error);
//       } else if (isMounted) {
//         setMessages(data || []);
//       }
//     }

//     loadMessages();

//     // 🧩 Real-time listener for messages
//     if (messageChannelRef.current) {
//       supabase.removeChannel(messageChannelRef.current);
//     }

//     const channel = supabase
//       .channel(`chat-${activeCustomer}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "INSERT",
//           schema: "public",
//           table: "messages",
//           filter: `customer_id=eq.${activeCustomer}`,
//         },
//         (payload) => {
//           const newMsg = payload.new as Message;
//           setMessages((prev) =>
//             prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
//           );
//         }
//       )
//       .subscribe();

//     messageChannelRef.current = channel;

//     return () => {
//       isMounted = false;
//       supabase.removeChannel(channel);
//     };
//   }, [activeCustomer]);

//   // ✅ Send message (Admin → Customer)
//   const handleSend = async (content: string) => {
//     if (!activeCustomer) {
//       alert("Please select a conversation first.");
//       return;
//     }

//     const payload = {
//       customer_id: activeCustomer,
//       sender_id: "admin-001", // Hardcoded admin ID for now
//       sender_role: "admin",
//       content,
//     };

//     const { error } = await supabase.from("messages").insert([payload]);

//     if (error) {
//       console.error("❌ Error sending message:", error);
//       alert("Failed to send message. Check console for details.");
//     }

//     // 🟡 No manual setMessages() — rely on realtime to handle new message display
//   };

//   return (
//     <div className="flex h-screen w-[700px] mx-auto border bg-white rounded shadow-sm">
//       {/* Sidebar */}
//       <aside className="w-1/4 border-r p-4 bg-gray-50">
//         <h2 className="font-bold mb-4 text-lg">Conversations</h2>
//         {conversations.length === 0 ? (
//           <p className="text-gray-400">No conversations yet</p>
//         ) : (
//           <ul>
//             {conversations.map((cid) => (
//               <li
//                 key={cid}
//                 onClick={() => setActiveCustomer(cid)}
//                 className={`p-2 cursor-pointer rounded mb-1 transition-colors ${
//                   cid === activeCustomer
//                     ? "bg-gray-300 font-semibold"
//                     : "hover:bg-gray-100"
//                 }`}
//               >
//                 {userMap[cid] || `User (${cid.slice(0, 6)}...)`}
//               </li>
//             ))}
//           </ul>
//         )}
//       </aside>

//       {/* Chat Section */}
//       <main className="flex-1 flex flex-col">
//         <div className="flex-1 p-4 overflow-y-auto">
//           {activeCustomer ? (
//             <MessageList messages={messages} meId="admin-001" />
//           ) : (
//             <div className="text-gray-400 text-center mt-10">
//               Select a conversation to view messages
//             </div>
//           )}
//         </div>

//         {activeCustomer && (
//           <div className="border-t p-4 bg-gray-50">
//             <MessageInput onSend={handleSend} />
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }

// I IMPLEMENTED TYPING IN DICATOR
// "use client";

// import { useEffect, useState, useRef } from "react";
// import { supabase } from "../../lib/supabaseClient";
// import MessageList from "../../components/MessageList";
// import MessageInput from "../../components/MessageInput";

// interface Message {
//   id: string;
//   customer_id: string;
//   sender_id: string;
//   sender_role: string;
//   content: string;
//   created_at: string;
// }

// export default function AdminPage() {
//   const [conversations, setConversations] = useState<string[]>([]);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [activeCustomer, setActiveCustomer] = useState<string | null>(null);
//   const [userMap, setUserMap] = useState<{ [id: string]: string }>({});
//   const [typingStatus, setTypingStatus] = useState<string | null>(null); // 👈 typing indicator state
//   const messageChannelRef = useRef<any>(null);
//   const typingChannelRef = useRef<any>(null);
//   const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

//   // 🧠 Load all unique conversations
//   useEffect(() => {
//     async function loadConversations() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("customer_id")
//         .order("created_at", { ascending: false });

//       if (error) {
//         console.error("❌ Error loading conversations:", error);
//         return;
//       }

//       const ids = Array.from(new Set(data.map((m) => m.customer_id)));
//       setConversations(ids);

//       // Optional user info mapping
//       try {
//         const res = await fetch("/api/users");
//         const json = await res.json();

//         const map: Record<string, string> = {};
//         json.users?.forEach((u: any) => {
//           map[u.id] = u.user_metadata?.name || u.email || "Unknown User";
//         });
//         setUserMap(map);
//       } catch {
//         console.warn("Skipping user map fetch (not required).");
//       }
//     }

//     loadConversations();

//     // Realtime conversation listener
//     const conversationChannel = supabase
//       .channel("admin-conversations")
//       .on(
//         "postgres_changes",
//         { event: "INSERT", schema: "public", table: "messages" },
//         (payload) => {
//           const newCustomerId = payload.new.customer_id;
//           setConversations((prev) =>
//             prev.includes(newCustomerId) ? prev : [newCustomerId, ...prev]
//           );
//         }
//       )
//       .subscribe();

//     return () => {
//       supabase.removeChannel(conversationChannel);
//     };
//   }, []);

//   // 🧠 Load messages + realtime listener
//   useEffect(() => {
//     if (!activeCustomer) return;
//     let isMounted = true;

//     async function loadMessages() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", activeCustomer)
//         .order("created_at", { ascending: true });

//       if (error) console.error("❌ Error loading messages:", error);
//       else if (isMounted) setMessages(data || []);
//     }

//     loadMessages();

//     // Remove previous channels
//     if (messageChannelRef.current)
//       supabase.removeChannel(messageChannelRef.current);
//     if (typingChannelRef.current)
//       supabase.removeChannel(typingChannelRef.current);

//     // 🟢 Subscribe to messages
//     const msgChannel = supabase
//       .channel(`chat-${activeCustomer}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "INSERT",
//           schema: "public",
//           table: "messages",
//           filter: `customer_id=eq.${activeCustomer}`,
//         },
//         (payload) => {
//           const newMsg = payload.new as Message;
//           setMessages((prev) =>
//             prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
//           );
//         }
//       )
//       .subscribe();

//     messageChannelRef.current = msgChannel;

//     // 🟣 Subscribe to typing events (realtime only, not DB)
//     const typingChannel = supabase.channel(`typing-${activeCustomer}`);

//     typingChannel
//       .on("broadcast", { event: "typing" }, (payload) => {
//         const { sender, isTyping } = payload.payload;
//         if (sender !== "admin" && isTyping) {
//           setTypingStatus("Customer is typing...");
//           if (typingTimeoutRef.current)
//             clearTimeout(typingTimeoutRef.current);
//           typingTimeoutRef.current = setTimeout(
//             () => setTypingStatus(null),
//             2000
//           );
//         }
//       })
//       .subscribe();

//     typingChannelRef.current = typingChannel;

//     return () => {
//       isMounted = false;
//       supabase.removeChannel(msgChannel);
//       supabase.removeChannel(typingChannel);
//     };
//   }, [activeCustomer]);

//   // ✅ Send message (Admin → Customer)
//   const handleSend = async (content: string) => {
//     if (!activeCustomer) {
//       alert("Please select a conversation first.");
//       return;
//     }

//     const payload = {
//       customer_id: activeCustomer,
//       sender_id: "admin-001", // 👈 Hardcoded for now
//       sender_role: "admin",
//       content,
//     };

//     const { error } = await supabase.from("messages").insert([payload]);

//     if (error) {
//       console.error("❌ Error sending message:", error);
//       alert("Failed to send message. Check console for details.");
//     }
//   };

//   // 🟠 Handle admin typing event
//   const handleTyping = async (isTyping: boolean) => {
//     if (!activeCustomer) return;
//     await supabase.channel(`typing-${activeCustomer}`).send({
//       type: "broadcast",
//       event: "typing",
//       payload: { sender: "admin", isTyping },
//     });
//   };

//   return (
//     <div className="flex h-screen w-[700px] mx-auto border bg-white rounded shadow-sm">
//       {/* Sidebar */}
//       <aside className="w-1/4 border-r p-4 bg-gray-50">
//         <h2 className="font-bold mb-4 text-lg">Conversations</h2>
//         {conversations.length === 0 ? (
//           <p className="text-gray-400">No conversations yet</p>
//         ) : (
//           <ul>
//             {conversations.map((cid) => (
//               <li
//                 key={cid}
//                 onClick={() => setActiveCustomer(cid)}
//                 className={`p-2 cursor-pointer rounded mb-1 transition-colors ${
//                   cid === activeCustomer
//                     ? "bg-gray-300 font-semibold"
//                     : "hover:bg-gray-100"
//                 }`}
//               >
//                 {userMap[cid] || `User (${cid.slice(0, 6)}...)`}
//               </li>
//             ))}
//           </ul>
//         )}
//       </aside>

//       {/* Chat Section */}
//       <main className="flex-1 flex flex-col">
//         <div className="flex-1 p-4 overflow-y-auto">
//           {activeCustomer ? (
//             <>
//               <MessageList messages={messages} meId="admin-001" />
//               {typingStatus && (
//                 <p className="text-gray-400 italic text-sm mt-2">
//                   {typingStatus}
//                 </p>
//               )}
//             </>
//           ) : (
//             <div className="text-gray-400 text-center mt-10">
//               Select a conversation to view messages
//             </div>
//           )}
//         </div>

//         {activeCustomer && (
//           <div className="border-t p-4 bg-gray-50">
//             <MessageInput onSend={handleSend} onTyping={handleTyping} />
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }




// This is the right functioni code
// "use client";

// import { useEffect, useState, useRef } from "react";
// import { supabase } from "../../lib/supabaseClient";
// import { useGetUser } from "@/hooks/useGetUser";
// import MessageList from "../../components/MessageList";
// import MessageInput from "../../components/MessageInput";

// interface Message {
//   id: string;
//   customer_id: string;
//   sender_id: string;
//   sender_role: string;
//   content: string;
//   created_at: string;
// }

// export default function AdminPage() {
//   const { user: admin } = useGetUser();
//   const [conversations, setConversations] = useState<string[]>([]);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [activeCustomer, setActiveCustomer] = useState<string | null>(null);
//   const [userMap, setUserMap] = useState<{ [id: string]: string }>({});
//   const messageChannelRef = useRef<any>(null);

//   // 🧠 Load conversations (unique customer_ids)
//   useEffect(() => {
//     async function loadConversations() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("customer_id")
//         .order("created_at", { ascending: false });

//       if (error) {
//         console.error("Error loading conversations:", error);
//         return;
//       }

//       const ids = Array.from(new Set(data.map((m) => m.customer_id)));
//       setConversations(ids);

//       // 🧩 Fetch user info (optional, for display names)
//       try {
//         const res = await fetch("/api/users");
//         const json = await res.json();

//         const map: Record<string, string> = {};
//         json.users?.forEach((u: any) => {
//           map[u.id] = u.user_metadata?.name || u.email || "Unknown User";
//         });
//         setUserMap(map);
//       } catch (err) {
//         console.error("Error fetching user map:", err);
//       }
//     }

//     loadConversations();

//     // 🧩 Real-time listener for new conversations
//     const conversationChannel = supabase
//       .channel("admin-conversations")
//       .on(
//         "postgres_changes",
//         { event: "INSERT", schema: "public", table: "messages" },
//         (payload) => {
//           const newCustomerId = payload.new.customer_id;
//           setConversations((prev) =>
//             prev.includes(newCustomerId) ? prev : [newCustomerId, ...prev]
//           );
//         }
//       )
//       .subscribe();

//     return () => {
//       supabase.removeChannel(conversationChannel);
//     };
//   }, []);

//   // 🧠 Load messages for the selected customer
//   useEffect(() => {
//     if (!activeCustomer) return;
//     let isMounted = true;

//     async function loadMessages() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", activeCustomer)
//         .order("created_at", { ascending: true });

//       if (error) {
//         console.error("Error fetching messages:", error);
//       } else if (isMounted) {
//         setMessages(data || []);
//       }
//     }

//     loadMessages();

//     // 🧩 Subscribe to real-time message updates
//     if (messageChannelRef.current) {
//       supabase.removeChannel(messageChannelRef.current);
//     }

//     const channel = supabase
//       .channel(`chat-${activeCustomer}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "INSERT",
//           schema: "public",
//           table: "messages",
//           filter: `customer_id=eq.${activeCustomer}`,
//         },
//         (payload) => {
//           const newMsg = payload.new as Message;
//           setMessages((prev) =>
//             prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
//           );
//         }
//       )
//       .subscribe();

//     messageChannelRef.current = channel;

//     return () => {
//       isMounted = false;
//       supabase.removeChannel(channel);
//     };
//   }, [activeCustomer]);

//   // ✅ FIXED: Send message (admin → customer)
//   const handleSend = async (content: string) => {
//     if (!activeCustomer) {
//       alert("Please select a conversation first.");
//       return;
//     }
// // remove this admin authentication i dont need it now  i wann to access the admin page by localhost:3000/admin
//     if (!admin?.id) {
//       alert("Admin not logged in or not loaded yet.");
//       return;
//     }

//     const payload = {
//       customer_id: activeCustomer,
//       sender_id: admin.id,
//       sender_role: "admin",
//       content,
//       created_at: new Date().toISOString(),
//     };

//     const { data, error } = await supabase.from("messages").insert([payload]);

//     if (error) {
//       console.error("❌ Error sending message:", error);
//       alert("Failed to send message. Check console for details.");
//       return;
//     }

//     // ✅ Instantly show message in UI for admin
//     setMessages((prev) => [
//       ...prev,
//       {
//         ...payload,
//         id: crypto.randomUUID(), // local fake id for instant UI
//       },
//     ]);
//   };

//   return (
//     <div className="flex h-screen w-[600px] mx-auto border bg-white">
//       {/* Sidebar */}
//       <aside className="w-1/4 border-r p-4 bg-gray-50">
//         <h2 className="font-bold mb-4">Conversations</h2>
//         {conversations.length === 0 ? (
//           <p className="text-gray-400">No conversations yet</p>
//         ) : (
//           <ul>
//             {conversations.map((cid) => (
//               <li
//                 key={cid}
//                 onClick={() => setActiveCustomer(cid)}
//                 className={`p-2 cursor-pointer rounded mb-1 ${
//                   cid === activeCustomer ? "bg-gray-300" : "hover:bg-gray-100"
//                 }`}
//               >
//                 {userMap[cid] || `User (${cid.slice(0, 6)}...)`}
//               </li>
//             ))}
//           </ul>
//         )}
//       </aside>

//       {/* Chat Section */}
//       <main className="flex-1 flex flex-col">
//         <div className="flex-1 p-4 overflow-y-auto">
//           {activeCustomer ? (
//             <MessageList messages={messages} meId={admin?.id || "admin"} />
//           ) : (
//             <div className="text-gray-400 text-center mt-10">
//               Select a conversation to view messages
//             </div>
//           )}
//         </div>

//         {activeCustomer && (
//           <div className="border-t p-4 bg-gray-50">
//             <MessageInput onSend={handleSend} />
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }


// "use client";

// import { useEffect, useState, useRef } from "react";
// import { supabase } from "../../lib/supabaseClient";
// import MessageList from "../../components/MessageList";
// import MessageInput from "../../components/MessageInput";

// interface Message {
//   id: string;
//   customer_id: string;
//   sender_id: string;
//   sender_role: string;
//   content: string;
//   created_at: string;
// }

// export default function AdminPage() {
//   const [conversations, setConversations] = useState<string[]>([]);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [activeCustomer, setActiveCustomer] = useState<string | null>(null);
//   const [userMap, setUserMap] = useState<{ [id: string]: string }>({});
//   const messageChannelRef = useRef<any>(null);

//   // 🧠 Load conversations (unique customer_ids)
//   useEffect(() => {
//     async function loadConversations() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("customer_id")
//         .order("created_at", { ascending: false });

//       if (error) {
//         console.error("Error loading conversations:", error);
//         return;
//       }

//       const ids = Array.from(new Set(data.map((m) => m.customer_id)));
//       setConversations(ids);

//       // 🧩 Fetch user info (optional, for display names)
//       try {
//         const res = await fetch("/api/users");
//         const json = await res.json();

//         const map: Record<string, string> = {};
//         json.users?.forEach((u: any) => {
//           map[u.id] = u.user_metadata?.name || u.email || "Unknown User";
//         });
//         setUserMap(map);
//       } catch (err) {
//         console.error("Error fetching user map:", err);
//       }
//     }

//     loadConversations();

//     // 🧩 Real-time listener for new conversations
//     const conversationChannel = supabase
//       .channel("admin-conversations")
//       .on(
//         "postgres_changes",
//         { event: "INSERT", schema: "public", table: "messages" },
//         (payload) => {
//           const newCustomerId = payload.new.customer_id;
//           setConversations((prev) =>
//             prev.includes(newCustomerId) ? prev : [newCustomerId, ...prev]
//           );
//         }
//       )
//       .subscribe();

//     return () => {
//       supabase.removeChannel(conversationChannel);
//     };
//   }, []);

//   // 🧠 Load messages for the selected customer
//   useEffect(() => {
//     if (!activeCustomer) return;
//     let isMounted = true;

//     async function loadMessages() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", activeCustomer)
//         .order("created_at", { ascending: true });

//       if (error) {
//         console.error("Error fetching messages:", error);
//       } else if (isMounted) {
//         setMessages(data || []);
//       }
//     }

//     loadMessages();

//     // 🧩 Subscribe to real-time message updates
//     if (messageChannelRef.current) {
//       supabase.removeChannel(messageChannelRef.current);
//     }

//     const channel = supabase
//       .channel(`chat-${activeCustomer}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "INSERT",
//           schema: "public",
//           table: "messages",
//           filter: `customer_id=eq.${activeCustomer}`,
//         },
//         (payload) => {
//           const newMsg = payload.new as Message;
//           setMessages((prev) =>
//             prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
//           );
//         }
//       )
//       .subscribe();

//     messageChannelRef.current = channel;

//     return () => {
//       isMounted = false;
//       supabase.removeChannel(channel);
//     };
//   }, [activeCustomer]);

//   // ✅ Send message (admin → customer) — no login required
//   const handleSend = async (content: string) => {
//   if (!activeCustomer) {
//     alert("Please select a conversation first.");
//     return;
//   }

//   // 👇 Hardcode the sender as "admin"
//   const payload = {
//     customer_id: activeCustomer,
//     sender_id: "admin", // fixed admin id
//     sender_role: "admin",
//     content,
//     created_at: new Date().toISOString(),
//   };

//   const { error } = await supabase.from("messages").insert([payload]);

//   if (error) {
//     console.error("❌ Error sending message:", error);
//     alert("Failed to send message. Check console for details.");
//   }
// };


//   return (
//     <div className="flex h-screen w-[600px] mx-auto border bg-white">
//       {/* Sidebar */}
//       <aside className="w-1/4 border-r p-4 bg-gray-50">
//         <h2 className="font-bold mb-4">Conversations</h2>
//         {conversations.length === 0 ? (
//           <p className="text-gray-400">No conversations yet</p>
//         ) : (
//           <ul>
//             {conversations.map((cid) => (
//               <li
//                 key={cid}
//                 onClick={() => setActiveCustomer(cid)}
//                 className={`p-2 cursor-pointer rounded mb-1 ${
//                   cid === activeCustomer ? "bg-gray-300" : "hover:bg-gray-100"
//                 }`}
//               >
//                 {userMap[cid] || `User (${cid.slice(0, 6)}...)`}
//               </li>
//             ))}
//           </ul>
//         )}
//       </aside>

//       {/* Chat Section */}
//       <main className="flex-1 flex flex-col">
//         <div className="flex-1 p-4 overflow-y-auto">
//           {activeCustomer ? (
//             <MessageList messages={messages} meId={"admin"} />
//           ) : (
//             <div className="text-gray-400 text-center mt-10">
//               Select a conversation to view messages
//             </div>
//           )}
//         </div>

//         {activeCustomer && (
//           <div className="border-t p-4 bg-gray-50">
//             <MessageInput onSend={handleSend} />
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }



"use client";

import { useEffect, useState, useRef } from "react";
import { supabase } from "../../lib/supabaseClient";
import MessageList from "../../components/MessageList";
import MessageInput from "../../components/MessageInput";

interface Message {
  id: string;
  customer_id: string;
  sender_id: string;
  sender_role: string;
  content: string;
  created_at: string;
}

export default function AdminPage() {
  const [conversations, setConversations] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeCustomer, setActiveCustomer] = useState<string | null>(null);
  const [userMap, setUserMap] = useState<{ [id: string]: string }>({});
  const messageChannelRef = useRef<any>(null);

  // 🧠 Load conversations
  useEffect(() => {
    async function loadConversations() {
      const { data, error } = await supabase
        .from("messages")
        .select("customer_id")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading conversations:", error);
        return;
      }

      const ids = Array.from(new Set(data.map((m) => m.customer_id)));
      setConversations(ids);

      try {
        // const res = await fetch("/api/users");
        // const json = await res.json();

        // const map: Record<string, string> = {};
        // json.users?.forEach((u: any) => {
        //   map[u.id] = u.user_metadata?.name || u.email || "Unknown User";
        // });
        // setUserMap(map);

        const res = await fetch("/api/users");
const json = await res.json();

const map: Record<string, string> = {};
json.users?.forEach((u: any) => {
  // ✅ Prefer name from user_metadata
  const displayName =
    u.user_metadata?.name ||
    (u.email ? u.email.split("@")[0] : null) || // fallback: email prefix
    "User";

  map[u.id] = displayName;
});

setUserMap(map);

      } catch (err) {
        console.error("Error fetching user map:", err);
      }
    }

    loadConversations();

    const conversationChannel = supabase
      .channel("admin-conversations")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const newCustomerId = payload.new.customer_id;
          setConversations((prev) =>
            prev.includes(newCustomerId) ? prev : [newCustomerId, ...prev]
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(conversationChannel);
    };
  }, []);

  // 🧠 Load messages for selected customer
  useEffect(() => {
    if (!activeCustomer) return;
    let isMounted = true;

    async function loadMessages() {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("customer_id", activeCustomer)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error fetching messages:", error);
      } else if (isMounted) {
        setMessages(data || []);
      }
    }

    loadMessages();

    if (messageChannelRef.current) {
      supabase.removeChannel(messageChannelRef.current);
    }

    const channel = supabase
      .channel(`chat-${activeCustomer}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `customer_id=eq.${activeCustomer}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
          );
        }
      )
      .subscribe();

    messageChannelRef.current = channel;

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [activeCustomer]);

  // ✅ Send message
  const handleSend = async (content: string) => {
    if (!activeCustomer) {
      alert("Please select a conversation first.");
      return;
    }

    const payload = {
      customer_id: activeCustomer,
      sender_id: "admin",
      sender_role: "admin",
      content,
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("messages").insert([payload]);

    if (error) {
      console.error("❌ Error sending message:", error);
      alert("Failed to send message. Check console for details.");
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full max-w-6xl mx-auto border bg-white">
      {/* Sidebar */}
      <aside
        className={`${
          activeCustomer ? "hidden md:block" : "block"
        } md:w-1/4 w-full border-r p-4 bg-gray-50`}
      >
        <h2 className="font-bold mb-4 text-lg text-center md:text-left">
          Conversations
        </h2>
        {conversations.length === 0 ? (
          <p className="text-gray-400 text-center md:text-left">
            No conversations yet
          </p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((cid) => (
              <li
                key={cid}
                onClick={() => setActiveCustomer(cid)}
                className={`p-2 cursor-pointer rounded ${
                  cid === activeCustomer ? "bg-gray-300" : "hover:bg-gray-100"
                }`}
              >
                {userMap[cid] || `User (${cid.slice(0, 6)}...)`}
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Chat Section */}
      <main
        className={`flex-1 flex flex-col ${
          !activeCustomer ? "hidden md:flex" : "flex"
        }`}
      >
        {/* Header (mobile back button) */}
        <div className="md:hidden p-2 border-b flex items-center justify-between bg-gray-100">
          <button
            onClick={() => setActiveCustomer(null)}
            className="text-sm text-blue-500 font-semibold"
          >
            ← Back
          </button>
          <h2 className="font-bold text-gray-700 text-sm">
            {activeCustomer
              ? userMap[activeCustomer] || "Chat"
              : "Conversations"}
          </h2>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {activeCustomer ? (
            <MessageList messages={messages} meId={"admin"} />
          ) : (
            <div className="text-gray-400 text-center mt-10 text-sm md:text-base">
              Select a conversation to view messages
            </div>
          )}
        </div>

        {activeCustomer && (
          <div className="border-t p-2 md:p-4 bg-gray-50">
            <MessageInput onSend={handleSend} />
          </div>
        )}
      </main>
    </div>
  );
}
