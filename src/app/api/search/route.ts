import { searchCompanies } from "@/lib/search/search";
import { validateParams } from "@/lib/search/validate";

// GET /api/search?q=&state=&status=&page=
export async function GET(request: Request) {
  try {
    const checked = validateParams(new URL(request.url).searchParams);
    if ("error" in checked) {
      return Response.json({ error: checked.error }, { status: 400 });
    }

    const output = searchCompanies(checked.input);
    return Response.json({
      ...output,
      // One flat object per company is easier for the page to use.
      results: output.results.map(({ company, ...match }) => ({ ...company, ...match })),
    });
  } catch (error) {
    // The details go to the server log, never to the user.
    console.error("Search failed:", error);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
