import { CompanySearch } from "@/components/CompanySearch";
import { getStates, getStatuses } from "@/lib/companies";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: Props) {
  // The address holds the search, so a refreshed or shared link opens with it.
  const params = await searchParams;
  const first = (name: string) => [params[name]].flat()[0] ?? "";

  return (
    <>
      <header className="hero">
        <div className="page-width">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
            Find the right company.
          </h1>
          <label htmlFor="q" className="mt-4 block text-lg sm:text-xl">
            Search by current name, former name or company number.
          </label>
        </div>
      </header>
      <main className="page-width">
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
    </>
  );
}
