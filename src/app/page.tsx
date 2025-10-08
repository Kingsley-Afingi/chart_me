import GoogleSignIn from "@/components/GoogleSignIn";
import Register from "@/components/Register";
// import Image from "next/image";

export default function Home() {
  return (
    <div className="flex items-center justify-center h-screen bg-slate-200">
      {/* <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={180}
          height={38}
          priority
        /> */}
        <div className="space-y-5 bg-white shadow-md rounded-md py-7 px-3 bg- flex flex-col items-center justify-center">
          <GoogleSignIn/>
          <Register/>
        </div>
    </div>
  );
}
