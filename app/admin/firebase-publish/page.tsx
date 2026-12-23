import Link from "next/link";
import { FirebaseSchoolMirrorSync } from "@/components/admin/FirebaseSchoolMirrorSync";

export default function FirebasePublishPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Link
          href="/"
          className="text-xs font-semibold text-forest-800 underline underline-offset-2"
        >
          Back to discovery
        </Link>
        <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal-950">
          Publish approved Firebase schools
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-charcoal-700">
          Sign in with the verified platform administrator account, then sync
          approved records from private representative accounts to the public
          school collection. Only approved, validated public fields are copied.
        </p>
      </div>
      <FirebaseSchoolMirrorSync />
    </main>
  );
}
