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
    <main className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <h1 className="text-2xl font-bold text-brand sm:text-3xl">Company search</h1>
      <p className="mt-1 mb-5 text-sm text-muted">
        {getCompanies().length} companies, all made up for this demo
      </p>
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
