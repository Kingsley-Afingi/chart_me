"use client";
import { useGetUser } from "@/hooks/useGetUser";

export default function UserProfile() {
  const { user} = useGetUser();

 
  return (
    <div>
      {user ? (
        <p>{user?.user_metadata?.name || user.email} </p>
      ) : (
        <p>Create Account</p>
      )}
    </div>
  );
}
