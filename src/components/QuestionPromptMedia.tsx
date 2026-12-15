"use client";

import React from "react";
import { sanitizeSvg } from "@/lib/sanitize-svg";
import { Question } from "@/types/exam";

/** Renders optional structured table and inline SVG diagram for a question prompt. */
export function QuestionPromptMedia({
  question,
  compact = false,
}: {
  question: Question;
  compact?: boolean;
}) {
  const marginBottom = compact ? 12 : 20;

  return (
    <>
      {question.table && (
        <div
          style={{
            marginBottom,
            overflowX: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              maxWidth: 520,
              borderCollapse: "collapse",
              fontSize: 14,
              background: "var(--app-surface)",
              border: "1px solid var(--app-border)",
            }}
          >
            <thead>
              <tr style={{ background: "var(--app-subtle)" }}>
                {question.table.headers.map((header, idx) => (
                  <th
                    key={idx}
                    style={{
                      padding: "8px 12px",
                      border: "1px solid var(--app-border)",
                      textAlign: "center",
                      fontWeight: 600,
                      color: "var(--app-text)",
                    }}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {question.table.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      style={{
                        padding: "8px 12px",
                        border: "1px solid var(--app-border)",
                        textAlign: "center",
                        color: "var(--app-text-secondary)",
                      }}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {question.svg && (
        <div
          className="svg-container"
          style={{
            marginBottom,
            padding: 12,
            background: "var(--app-subtle)",
            border: "1px solid var(--app-border)",
            borderRadius: 10,
            display: "flex",
            justifyContent: "center",
          }}
          dangerouslySetInnerHTML={{ __html: sanitizeSvg(question.svg) }}
        />
      )}
    </>
  );
}
