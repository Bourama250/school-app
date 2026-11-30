import Link from "next/link";

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6 dark:bg-gray-950">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Access denied</p>
        <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
          This account cannot access school management.
        </h1>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          Contact a school administrator if you need an administrator or staff account.
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
          Return home
        </Link>
      </div>
    </main>
  );
}