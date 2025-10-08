import Link from "next/link"

const Register = () => {
  return (
    <div>
        <Link href="/register">
        <span className="bg-green-600 text-white px-2 py-[12px] rounded-md">SignIn with Email / Password</span>
        </Link>
    </div>
  )
}

export default Register