import { connection } from "next/server";
import { getCompanies } from "@/lib/companies";

export default async function Home() {
  // Wait for a real visit, so the count comes from the running server and is
  // not saved into the page at build time.
  await connection();
  const companies = getCompanies();

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Company search</h1>
      <p>{companies.length} companies</p>
    </main>
  );
}
