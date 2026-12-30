import { CompanySearch } from "@/components/CompanySearch";
import { getCompanies, getStates, getStatuses } from "@/lib/companies";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: Props) {
  // Reading the address means this page is built for each visit, so the count
  // comes from the running server and is not saved at build time.
  const params = await searchParams;
  const first = (name: string) => [params[name]].flat()[0] ?? "";

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">Company search</h1>
      <p>{getCompanies().length} companies</p>
      <CompanySearch
        initialSearch={{
          q: first("q"),
          state: first("state"),
          status: first("status"),
          page: first("page") || "1",
        }}
        states={getStates()}
        statuses={getStatuses()}
      />
    </main>
  );
}
