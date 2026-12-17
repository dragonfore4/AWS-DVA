import { rich } from "@/lib/richtext";

/**
 * Wide screens: a normal table. Phones: each row becomes a small card (first cell = title,
 * other cells labelled with their column header). A 3-column table squeezed into 375px made
 * Thai text break after every few characters, so the table is hidden below the `sm` breakpoint.
 */
export function ComparisonTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <>
      <div className="thin-scroll my-5 hidden overflow-x-auto rounded-lg border border-[var(--rule)] sm:block">
        <table className="w-full border-collapse text-[0.88rem]">
          <thead>
            <tr className="bg-[var(--bg-soft)]">
              {headers.map((h, i) => (
                <th
                  key={i}
                  className="border-b border-[var(--rule)] px-3.5 py-2.5 text-left font-medium text-[var(--ink)]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} className="align-top">
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`border-b border-[var(--rule)] px-3.5 py-2.5 leading-6 ${
                      ci === 0 ? "font-medium text-[var(--ink)]" : "text-[var(--ink)]/85"
                    } prose-rt`}
                  >
                    {rich(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="my-5 space-y-3 sm:hidden">
        {rows.map((row, ri) => (
          <div key={ri} className="overflow-hidden rounded-lg border border-[var(--rule)]">
            {row[0].trim() !== "" && (
              <div className="prose-rt bg-[var(--bg-soft)] px-3.5 py-2 font-medium leading-6 text-[var(--ink)]">
                {rich(row[0])}
              </div>
            )}
            <div className="divide-y divide-[var(--rule)]">
              {row.slice(1).map((cell, ci) => (
                <div key={ci} className="px-3.5 py-2.5">
                  {headers[ci + 1]?.trim() && (
                    <div className="mb-0.5 text-[0.75rem] font-medium text-[var(--ink-faint)]">
                      {headers[ci + 1]}
                    </div>
                  )}
                  <div className="prose-rt leading-6 text-[var(--ink)]/85">{rich(cell)}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
