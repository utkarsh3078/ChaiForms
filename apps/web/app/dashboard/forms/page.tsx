import { redirect } from "next/navigation";

// The forms list lives at /dashboard. Keep this route so old links (including ?create=1) still work.
export default async function FormsIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { create } = await searchParams;
  redirect(create === "1" ? "/dashboard?create=1" : "/dashboard");
}
