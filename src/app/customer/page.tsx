
// "use client";
// import { useEffect, useState, useRef } from "react";
// import { supabase } from "../../lib/supabaseClient";
// import MessageList from "../../components/MessageList";
// import MessageInput from "../../components/MessageInput";
// import { useGetUser } from "@/hooks/useGetUser";
// import SignOut from "@/components/SignOut";

// export default function CustomerPage() {
//   const { user, isLoading } = useGetUser();
//   const [messages, setMessages] = useState<any[]>([]);
//   const messageChannelRef = useRef<any>(null);

//   // 🧠 Load messages on login
//   useEffect(() => {
//     if (!user) return;

//     async function loadMessages() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", user.id)
//         .order("created_at", { ascending: true });

//       if (error) {
//         console.error("Error fetching messages:", error.message);
//       } else {
//         setMessages(data || []);
//       }
//     }

//     loadMessages();

//     // ✅ Real-time listener for new messages (from admin or self)
//     if (messageChannelRef.current) {
//       supabase.removeChannel(messageChannelRef.current);
//     }

//     const channel = supabase
//       .channel(`customer-chat-${user.id}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "INSERT",
//           schema: "public",
//           table: "messages",
//           filter: `customer_id=eq.${user.id}`,
//         },
//         (payload) => {
//           const newMsg = payload.new;
//           setMessages((prev) =>
//             prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
//           );
//         }
//       )
//       .subscribe();

//     messageChannelRef.current = channel;

//     return () => {
//       supabase.removeChannel(channel);
//     };
//   }, [user]);

//   // ✅ Send message (Customer → Admin)
//   const handleSend = async (content: string) => {
//     if (!user) return;

//     const payload = {
//       customer_id: user.id,
//       sender_id: user.id,
//       sender_role: "customer",
//       content,
//     };

//     const { error } = await supabase.from("messages").insert([payload]);
//     if (error) {
//       console.error("Error sending message:", error.message);
//       return;
//     }

//     // 🟡 No manual append; real-time listener will auto-update
//   };

//   if (isLoading) return <div>Loading user...</div>;
//   if (!user) return <div>Please log in to chat</div>;

//   const meId = user.id;

//   return (
//     <div>
//       <SignOut/>
//       <div className="flex flex-col border w-[400px] mx-auto h-screen">
//       <div className="p-4 font-semibold text-gray-700">
//         Welcome, {user.user_metadata?.name || user.email}
//       </div>
//       <div className="flex-1 overflow-y-auto p-4">
//         <MessageList messages={messages} meId={meId} />
//       </div>
//       <div className="border-t p-4">
//         <MessageInput onSend={handleSend} />
//       </div>
      
//     </div>
//     </div>
//   );
// }


"use client";
import { useEffect, useState, useRef } from "react";
import { supabase } from "../../lib/supabaseClient";
import MessageList from "../../components/MessageList";
import MessageInput from "../../components/MessageInput";
import { useGetUser } from "@/hooks/useGetUser";
import SignOut from "@/components/SignOut";

export default function CustomerPage() {
  const { user, isLoading } = useGetUser();
  const [messages, setMessages] = useState<any[]>([]);
  const messageChannelRef = useRef<any>(null);

  // 🧠 Load messages on login
  useEffect(() => {
    if (!user) return;

    async function loadMessages() {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error fetching messages:", error.message);
      } else {
        setMessages(data || []);
      }
    }

    loadMessages();

    // ✅ Real-time listener for new messages (from admin or self)
    if (messageChannelRef.current) {
      supabase.removeChannel(messageChannelRef.current);
    }

    const channel = supabase
      .channel(`customer-chat-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `customer_id=eq.${user.id}`,
        },
        (payload) => {
          const newMsg = payload.new;
          setMessages((prev) =>
            prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
          );
        }
      )
      .subscribe();

    messageChannelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // ✅ Send message (Customer → Admin)
  const handleSend = async (content: string) => {
    if (!user) return;

    const payload = {
      customer_id: user.id,
      sender_id: user.id,
      sender_role: "customer",
      content,
    };

    const { error } = await supabase.from("messages").insert([payload]);
    if (error) {
      console.error("Error sending message:", error.message);
      return;
    }

    // 🟡 No manual append; real-time listener will auto-update
  };

  if (isLoading) return <div>Loading user...</div>;
  if (!user) return <div>Please log in to chat</div>;

  const meId = user.id;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Sign out button */}
      <div className="p-3">
        <SignOut />
      </div>

      {/* Chat container */}
      <div
        className="
          flex flex-col border 
          mx-auto 
          w-full sm:w-[90%] md:w-[600px] 
          h-[90vh] max-h-screen 
          rounded-lg shadow-sm bg-white
        "
      >
        {/* Header */}
        <div className="p-4 font-semibold text-gray-700 border-b text-center text-sm sm:text-base">
          Welcome, {user.user_metadata?.name || user.email}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <MessageList messages={messages} meId={meId} />
        </div>

        {/* Input */}
        <div className="border-t p-3 sm:p-4 bg-gray-50">
          <MessageInput onSend={handleSend} />
        </div>
      </div>
    </div>
  );
}




// THIS IS FOR IMPLEMENTING THE TYPING INDICATOR
// "use client";
// import { useEffect, useState, useRef } from "react";
// import { supabase } from "../../lib/supabaseClient";
// import MessageList from "../../components/MessageList";
// import MessageInput from "../../components/MessageInput";
// import { useGetUser } from "@/hooks/useGetUser";
// import SignOut from "@/components/SignOut";

// export default function CustomerPage() {
//   const { user, isLoading } = useGetUser();
//   const [messages, setMessages] = useState<any[]>([]);
//   const [isAdminTyping, setIsAdminTyping] = useState(false); // 👈 typing state
//   const messageChannelRef = useRef<any>(null);
//   const typingChannelRef = useRef<any>(null);
//   const typingTimeout = useRef<NodeJS.Timeout | null>(null);

//   // 🧠 Load messages on login
//   useEffect(() => {
//     if (!user) return;

//     async function loadMessages() {
//       const { data, error } = await supabase
//         .from("messages")
//         .select("*")
//         .eq("customer_id", user.id)
//         .order("created_at", { ascending: true });

//       if (error) {
//         console.error("Error fetching messages:", error.message);
//       } else {
//         setMessages(data || []);
//       }
//     }

//     loadMessages();

//     // ✅ Real-time listener for new messages (from admin or self)
//     if (messageChannelRef.current) {
//       supabase.removeChannel(messageChannelRef.current);
//     }

//     const channel = supabase
//       .channel(`customer-chat-${user.id}`)
//       .on(
//         "postgres_changes",
//         {
//           event: "INSERT",
//           schema: "public",
//           table: "messages",
//           filter: `customer_id=eq.${user.id}`,
//         },
//         (payload) => {
//           const newMsg = payload.new;
//           setMessages((prev) =>
//             prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
//           );
//         }
//       )
//       .subscribe();

//     messageChannelRef.current = channel;

//     return () => {
//       supabase.removeChannel(channel);
//     };
//   }, [user]);

//   // 👇 Typing Indicator (Realtime)
//   useEffect(() => {
//     if (!user) return;

//     // Subscribe to typing events from admin
//     const typingChannel = supabase.channel(`typing-${user.id}`);

//     typingChannel
//       .on("broadcast", { event: "typing" }, (payload) => {
//         const { role, typing } = payload.payload;
//         if (role === "admin") {
//           setIsAdminTyping(typing);

//           // auto hide typing after 3 seconds if no new event
//           if (typingTimeout.current) clearTimeout(typingTimeout.current);
//           if (typing) {
//             typingTimeout.current = setTimeout(
//               () => setIsAdminTyping(false),
//               3000
//             );
//           }
//         }
//       })
//       .subscribe();

//     typingChannelRef.current = typingChannel;

//     return () => {
//       supabase.removeChannel(typingChannel);
//     };
//   }, [user]);

//   // ✅ Send message (Customer → Admin)
//   const handleSend = async (content: string) => {
//     if (!user) return;

//     const payload = {
//       customer_id: user.id,
//       sender_id: user.id,
//       sender_role: "customer",
//       content,
//     };

//     const { error } = await supabase.from("messages").insert([payload]);
//     if (error) {
//       console.error("Error sending message:", error.message);
//       return;
//     }
//   };

//   // 👇 Handle typing broadcast from Customer → Admin
//   const handleTyping = async (isTyping: boolean) => {
//     if (!user) return;

//     await supabase.channel(`typing-${user.id}`).send({
//       type: "broadcast",
//       event: "typing",
//       payload: { role: "customer", typing: isTyping },
//     });
//   };

//   if (isLoading) return <div>Loading user...</div>;
//   if (!user) return <div>Please log in to chat</div>;

//   const meId = user.id;

//   return (
//     <div>
//       <SignOut />
//       <div className="flex flex-col border w-[400px] mx-auto h-screen">
//         <div className="p-4 font-semibold text-gray-700">
//           Welcome, {user.user_metadata?.name || user.email}
//         </div>

//         <div className="flex-1 overflow-y-auto p-4">
//           <MessageList messages={messages} meId={meId} />

//           {/* 👇 Show typing indicator */}
//           {isAdminTyping && (
//             <p className="text-sm text-gray-500 italic mt-2">
//               Admin is typing...
//             </p>
//           )}
//         </div>

//         <div className="border-t p-4">
//           <MessageInput onSend={handleSend} onTyping={handleTyping} />
//         </div>
//       </div>
//     </div>
//   );
// }

