/* Unit test questions. Each question:
   q: prompt (math between $…$), r: lesson section to review (id on this page, or "page.html#id"),
   either c: [choices] with a: index of the right one,
   or t: answer line with [] blanks ([8] = 8 characters wide) and a: [answers], one per blank.
   Answers are values or expressions (in x unless v says otherwise). set: blanks in any order.
   form: "simp" (simplest form), "expanded" or "factored". tol: allowed rounding error. h: a nudge shown on a miss. */
(typeof window !== "undefined" ? window : globalThis).UNIT_TESTS = {
  "a2-1": {
    title: "Functions and Transformations",
    tip: "Type fractions as 3/4, powers with ^ (x^2), square roots as sqrt(x) and cube roots as cbrt(x).",
    qs: [
      { q: "Which parent function has a V-shaped graph?", c: ["$f(x) = x^2$", "$f(x) = |x|$", "$f(x) = \\sqrt{x}$", "$f(x) = x^3$"], a: 1, r: "pf-h" },
      { q: "How does the graph of $g(x) = (x - 4)^2 + 1$ compare with the graph of $f(x) = x^2$?", c: ["It moves right 4 and up 1.", "It moves left 4 and up 1.", "It moves right 4 and down 1.", "It moves left 4 and down 1."], a: 0, r: "tr-h" },
      { q: "How does the graph of $g(x) = -2|x| + 3$ compare with the graph of $f(x) = |x|$?", c: ["Reflected over the $x$-axis, stretched vertically by 2, then moved up 3.", "Reflected over the $y$-axis, stretched vertically by 2, then moved up 3.", "Reflected over the $x$-axis, shrunk vertically by a factor of $\\frac{1}{2}$, then moved up 3.", "Stretched vertically by 2, then moved down 3."], a: 0, r: "tr-h" },
      { q: "The graph of $f(x) = x^3$ is moved left 5 and down 2. Write the equation of the new graph.", t: "$g(x) =$ [12]", a: ["(x+5)^3-2"], r: "tr-h" },
      { q: "The point $(2, 4)$ is on the graph of $f(x) = x^2$. Where does it land on the graph of $g(x) = -(x - 1)^2 + 5$?", t: "( [] , [] )", a: [3, 1], r: "tr-h", h: "Move the point, don't plug in." },
      { q: "Write the equation of $f(x) = \\sqrt{x}$ after a horizontal shrink by a factor of $\\frac{1}{3}$, then a shift up 4.", t: "$g(x) =$ [12]", a: ["sqrt(3x)+4"], r: "tr-h" },
      { q: "Use $f(x) = \\sys{x^2 - 1, & \\text{if } x < 2 \\\\ 3x + 4, & \\text{if } x >= 2}$ to evaluate.", t: "$f(-3) =$ [] $\\quad f(2) =$ []", a: [8, 10], r: "pw-h", h: "Check which piece each input belongs to." },
      { q: "Let $f(x) = 2x - 3$ and $g(x) = x^2 + 1$. Find $(f - g)(x)$ and simplify.", t: "$(f - g)(x) =$ [14]", a: ["-x^2+2x-4"], form: "expanded", r: "op-h" },
      { q: "Let $f(x) = 2x - 3$ and $g(x) = x^2 + 1$. Find $(f \\circ g)(x)$ and simplify.", t: "$(f \\circ g)(x) =$ [12]", a: ["2x^2-1"], form: "expanded", r: "op-h" },
      { q: "Let $f(x) = 2x - 3$ and $g(x) = x^2 + 1$. Evaluate $(g \\circ f)(2)$.", t: "$(g \\circ f)(2) =$ []", a: [2], r: "op-h", h: "Work from the inside out." },
      { q: "Find the inverse of $f(x) = \\frac{x + 7}{3}$.", t: "$f^{-1}(x) =$ [12]", a: ["3x-7"], r: "inv-h" },
      { q: "Find the inverse of $f(x) = x^3 - 2$.", t: "$f^{-1}(x) =$ [12]", a: ["cbrt(x+2)"], r: "inv-h" },
      { q: "Which function has an inverse that is also a function?", c: ["$f(x) = x^2 - 4$", "$f(x) = |x| + 1$", "$f(x) = \\sqrt{x - 3}$", "$f(x) = x^4$"], a: 2, r: "inv-h", h: "Use the horizontal line test." },
    ] },
};
if (typeof module !== "undefined") module.exports = globalThis.UNIT_TESTS;
