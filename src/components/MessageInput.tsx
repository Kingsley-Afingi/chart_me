// THIS IS PERFECTLY WORKING WELL WITHOUT TYPING INDICATOR
"use client";

import { useState } from "react";

interface Props {
  onSend: (content: string) => void | Promise<void>;
}

export default function MessageInput({ onSend }: Props) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = value.trim();
    if (!text) return;
    try {
      setSending(true);
      await onSend(text);
      setValue("");
    } catch (err) {
      console.error("send error", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type a message..."
        className="flex-1 border rounded px-3 py-2"
      />
      <button
        type="submit"
        disabled={sending}
        className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
      >
        {sending ? "..." : "Send"}
      </button>
    </form>
  );
}


// THIS IS FOR TYPING INDICATOR
// import { useState } from "react";

// // ✅ Define Props clearly for TypeScript
// interface MessageInputProps {
//   onSend: (content: string) => void | Promise<void>;
//   onTyping?: (isTyping: boolean) => void | Promise<void>;
// }

// export default function MessageInput({ onSend, onTyping }: MessageInputProps) {
//   const [value, setValue] = useState("");

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setValue(e.target.value);

//     // ✅ Trigger typing event if provided
//     onTyping?.(true);

//     // Stop typing after 1 second of inactivity
//     setTimeout(() => onTyping?.(false), 1000);
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!value.trim()) return;
//     await onSend(value.trim());
//     setValue("");
//     onTyping?.(false);
//   };

//   return (
//     <form onSubmit={handleSubmit} className="flex gap-2">
//       <input
//         type="text"
//         value={value}
//         onChange={handleChange}
//         placeholder="Type a message..."
//         className="flex-1 border rounded px-3 py-2 focus:outline-none"
//       />
//       <button
//         type="submit"
//         className="bg-blue-500 text-white px-4 py-2 rounded"
//       >
//         Send
//       </button>
//     </form>
//   );
// }

