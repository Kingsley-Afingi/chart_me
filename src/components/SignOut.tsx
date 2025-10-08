// components/SignOut.tsx
"use client";
import { supabase } from "@/lib/supabaseClient";

export default function SignOut() {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    // optionally redirect:
    window.location.href = "/";
  };

  return <button onClick={handleSignOut} className="px-3 cursor-pointer  py-1 border text-red-800">Sign out</button>;
}
