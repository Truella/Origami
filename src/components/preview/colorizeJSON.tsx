import React, { ReactNode } from "react";

export function colorizeJSON(json: string): ReactNode {
  // Regex to match keys, strings, numbers, booleans/null, and punctuation
  const regex = /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?|[{}[\]:,])/g;

  const parts = json.split(regex).filter((p, i) => {
    // Filter out undefined matches from the capturing groups
    return p !== undefined;
  });

  // Re-split and map to keep the original structure including capturing group matches correctly
  // Actually, split with capturing groups returns the matches in the array.
  // We need to be careful with the mapping.
  
  const tokens: ReactNode[] = [];
  let lastIndex = 0;
  
  json.replace(regex, (match, p1, p2, p3, p4, offset) => {
    // Add text before match
    if (offset > lastIndex) {
      tokens.push(json.substring(lastIndex, offset));
    }

    let className = "";
    if (/^"/.test(match)) {
      if (/:$/.test(match)) {
        className = "text-forge-ember"; // Keys
      } else {
        className = "text-forge-safe"; // Strings
      }
    } else if (/true|false|null/.test(match)) {
      className = "text-forge-ash"; // Booleans/null
    } else if (/[0-9]/.test(match)) {
      className = "text-forge-spark"; // Numbers
    } else if (/[{}[\]:,]/.test(match)) {
      className = "text-forge-rim"; // Punctuation
    }

    tokens.push(
      <span key={offset} className={className}>
        {match}
      </span>
    );
    
    lastIndex = offset + match.length;
    return match;
  });

  // Add remaining text
  if (lastIndex < json.length) {
    tokens.push(json.substring(lastIndex));
  }

  return <>{tokens}</>;
}
