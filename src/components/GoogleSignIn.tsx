"use client";

import { supabase } from "@/lib/supabaseClient";

export default function GoogleSignIn({ redirectTo = "/customer" }: { redirectTo?: string }) {
  const handleSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // where Supabase should redirect the user after authentication
        redirectTo: `${window.location.origin}${redirectTo}`,
      },
    });
    if (error) {
      console.error("Google sign-in error:", error.message);
      alert("Sign in error: " + error.message);
    }
    // For OAuth we usually redirect and Supabase handles the rest.
  };

  return (
    <div >
      <button
      onClick={handleSignIn}
      className="px-4 py-2 bg-red-600 text-white rounded cursor-pointer  "
    >
      Sign in with Google
    </button>
    </div>
  );
}
