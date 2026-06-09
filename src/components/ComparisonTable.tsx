import { rich } from "@/lib/richtext";

export function ComparisonTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="thin-scroll my-5 overflow-x-auto rounded-lg border border-[var(--rule)]">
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
  );
}
