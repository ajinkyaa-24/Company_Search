import { CompanySearch } from "@/components/CompanySearch";
import { getOverview } from "@/lib/companies";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: Props) {
  // The address holds the search, so a refreshed or shared link opens with it.
  const params = await searchParams;
  const { states, statuses } = getOverview();
  const first = (name: string) => [params[name]].flat()[0] ?? "";

  return (
    <>
      <section className="hero">
        <div className="page-width">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Know the company before you do business
          </h1>
          <p className="mt-3 text-lg sm:text-xl">
            Check its status, registered state, incorporation date and paid-up capital in one
            search.
          </p>
        </div>
      </section>
      <main className="page-width w-full flex-1">
        <CompanySearch
          initialSearch={{
            q: first("q"),
            state: first("state"),
            status: first("status"),
            page: first("page") || "1",
          }}
          states={states}
          statuses={statuses}
        />
      </main>
    </>
  );
}
