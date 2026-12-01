"use client";

import React from "react";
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
              background: "#fff",
              border: "1px solid #d9d9d9",
            }}
          >
            <thead>
              <tr style={{ background: "#f0f5ff" }}>
                {question.table.headers.map((header, idx) => (
                  <th
                    key={idx}
                    style={{
                      padding: "8px 12px",
                      border: "1px solid #d9d9d9",
                      textAlign: "center",
                      fontWeight: 600,
                      color: "#1f2937",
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
                        border: "1px solid #d9d9d9",
                        textAlign: "center",
                        color: "#374151",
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
            background: "#fafafa",
            border: "1px solid #f0f0f0",
            borderRadius: 8,
            display: "flex",
            justifyContent: "center",
          }}
          dangerouslySetInnerHTML={{ __html: question.svg }}
        />
      )}
    </>
  );
}
