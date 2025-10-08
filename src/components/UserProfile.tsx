"use client";
import { useGetUser } from "@/hooks/useGetUser";

export default function UserProfile() {
  const { user, isLoading } = useGetUser();

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <p>Create Account</p>;
  }

  return (
    <div>
      <p>{user.user_metadata?.name || user.email}</p>
    </div>
  );
}
