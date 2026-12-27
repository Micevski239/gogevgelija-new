import { notFound } from "next/navigation";

/** Any unknown path under a language renders that language's designed 404 (`[lang]/not-found.tsx`) inside the site layout. */
export default function UnknownPage() {
  notFound();
}
