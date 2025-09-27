export default function handler(req, res) {
  const { language, code } = req.body;

  const loops = (code.match(/for|while/g) || []).length;
  const rec = (code.match(/function|def/g) || []).length;
  const bigOHint =
    loops >= 2
      ? "Likely O(n^2) or worse (multiple loops detected)"
      : loops === 1
      ? "Likely O(n)"
      : "Likely O(1)";

  const styleIssues = [];
  if (language === "javascript" && /var\s+\w+/.test(code))
    styleIssues.push("Avoid using var, use let/const instead");
  if (language === "python" && /\t/.test(code))
    styleIssues.push("Tabs detected, prefer spaces");

  const suggestions = [];
  if (loops >= 2) suggestions.push("Consider hash maps/sets to reduce nested loops");

  res.json({ bigOHint, loops, recursionGuess: rec > 0, styleIssues, suggestions });
}
