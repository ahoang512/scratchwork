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
  "a2-2": {
    title: "Systems and Matrices",
    tip: "Type one number in each box. Fractions like 3/4 and negatives like -2 are fine.",
    qs: [
      { q: "What is the size of $B = \\mat{3&0\\\\-2&5\\\\1&8}$?", t: "[3] $\\times$ [3]", a: [3, 2], r: "mx-h", h: "Rows come first." },
      { q: "For the same matrix $B = \\mat{3&0\\\\-2&5\\\\1&8}$, what is the entry $b_{21}$?", t: "$b_{21} =$ []", a: [-2], r: "mx-h" },
      { q: "Let $A = \\mat{2&-1\\\\0&3}$ and $B = \\mat{4&5\\\\-6&1}$. Find $2A - B$.", t: "$2A - B =$ $\\mat{[3]&[3]\\\\[3]&[3]}$", a: [0, -7, 6, 5], r: "ma-h" },
      { q: "Multiply.", t: "$\\mat{1&2\\\\3&-1} \\mat{2&0\\\\1&4} =$ $\\mat{[3]&[3]\\\\[3]&[3]}$", a: [4, 8, 5, -4], r: "ma-h", h: "Each entry is a row of the first matrix times a column of the second." },
      { q: "$A$ is a $2 \\times 3$ matrix and $B$ is a $3 \\times 4$ matrix. Which statement is true?", c: ["$AB$ is defined, and it is $2 \\times 4$.", "$AB$ is defined, and it is $3 \\times 3$.", "$BA$ is defined, and it is $3 \\times 3$.", "Neither $AB$ nor $BA$ is defined."], a: 0, r: "ma-h" },
      { q: "Find the determinant.", t: "$\\vmat{5&3\\\\2&4} =$ []", a: [14], r: "di-h" },
      { q: "Find the inverse of $A = \\mat{3&1\\\\5&2}$.", t: "$A^{-1} =$ $\\mat{[3]&[3]\\\\[3]&[3]}$", a: [2, -1, -5, 3], r: "di-h" },
      { q: "Which matrix has no inverse?", c: ["$\\mat{2&4\\\\1&2}$", "$\\mat{1&2\\\\3&4}$", "$\\mat{2&0\\\\0&2}$", "$\\mat{0&1\\\\1&0}$"], a: 0, r: "di-h" },
      { q: "In the system $\\sys{x + y - z = 1 \\\\ 2x - y + 3z = 13 \\\\ x + 2y + z = 12}$ add the first two equations to cancel $y$. What equation is left?", t: "[] $x +$ [] $z =$ []", a: [3, 2, 14], r: "el-h" },
      { q: "Solve the same system: $\\sys{x + y - z = 1 \\\\ 2x - y + 3z = 13 \\\\ x + 2y + z = 12}$", t: "$(x, y, z) =$ ( [] , [] , [] )", a: [2, 3, 4], r: "el-h", h: "Check your answer in all three equations." },
      { q: "Write the augmented matrix for the system $2x - y = 5$, $x + 3y = -1$. Put the constants in the last column.", t: "$\\mat{[3]&[3]&[3]\\\\[3]&[3]&[3]}$", a: [2, -1, 5, 1, 3, -1], r: "au-h" },
      { q: "Which row operation turns $\\mat{1&3&4\\\\2&5&1}$ into $\\mat{1&3&4\\\\0&-1&-7}$?", c: ["$R_2 \\to R_2 - 2R_1$", "$R_2 \\to R_2 + 2R_1$", "$R_2 \\to 2R_1 - R_2$", "$R_1 \\leftrightarrow R_2$"], a: 0, r: "au-h" },
      { q: "An augmented matrix row reduces to $\\mat{1&0&0&-2\\\\0&1&0&5\\\\0&0&1&0}$, with the constants in the last column. What is the solution?", t: "$(x, y, z) =$ ( [] , [] , [] )", a: [-2, 5, 0], r: "au-h" },
    ] },
  "a2-3": {
    title: "Quadratics and Complex Numbers",
    tip: "Type i for the imaginary unit and write answers as a + bi, like 3 - 2i. Square roots can be typed as sqrt(3) or √3, so 4i√3 or 4isqrt(3).",
    qs: [
      { q: "Simplify $\\sqrt{-48}$.", t: "[10]", a: ["4i*sqrt(3)"], form: "cplx", r: "i-h" },
      { q: "Simplify $\\sqrt{-4} \\cdot \\sqrt{-25}$.", t: "[]", a: [-10], r: "i-h", h: "Take the $i$ out of each root before you multiply." },
      { q: "What is $i^{23}$?", c: ["$i$", "$-1$", "$-i$", "$1$"], a: 2, r: "i-h", h: "The powers of $i$ repeat every four." },
      { q: "Subtract and write the answer as $a + bi$.", t: "$(5 - 3i) - (2 + 4i) =$ [10]", a: ["3-7i"], form: "cplx", r: "cn-h" },
      { q: "Multiply and write the answer as $a + bi$.", t: "$(3 + 2i)(4 - i) =$ [10]", a: ["14+5i"], form: "cplx", r: "cn-h", h: "Replace $i^2$ with $-1$." },
      { q: "Divide and write the answer as $a + bi$.", t: "$\\frac{5 + 5i}{1 + 2i} =$ [10]", a: ["3-i"], form: "cplx", r: "cn-h", h: "Multiply the top and bottom by the conjugate of the bottom." },
      { q: "Solve $x^2 + 49 = 0$.", t: "$x =$ [8] or $x =$ [8]", a: ["7i", "-7i"], set: true, form: "cplx", r: "qs-h" },
      { q: "Solve $(x + 1)^2 + 25 = 0$.", t: "$x =$ [8] or $x =$ [8]", a: ["-1+5i", "-1-5i"], set: true, form: "cplx", r: "qs-h" },
      { q: "Solve $x^2 - 6x + 13 = 0$.", t: "$x =$ [8] or $x =$ [8]", a: ["3+2i", "3-2i"], set: true, form: "cplx", r: "qs-h" },
      { q: "Find the discriminant of $2x^2 - 3x + 5 = 0$.", t: "$b^2 - 4ac =$ []", a: [-31], r: "dc-h" },
      { q: "What kind of solutions does $4x^2 - 12x + 9 = 0$ have?", c: ["Two real solutions", "One real solution (a double root)", "Two complex solutions that aren't real"], a: 1, r: "dc-h", h: "Find the discriminant first." },
      { q: "Solve $x^2 - 2x - 8 > 0$.", t: "$x <$ [] or $x >$ []", a: [-2, 4], r: "qi-h" },
      { q: "Which is the solution of $x^2 + 3x - 10 <= 0$?", c: ["$-5 <= x <= 2$", "$x <= -5$ or $x >= 2$", "$-5 < x < 2$", "$-2 <= x <= 5$"], a: 0, r: "qi-h" },
    ] },
};
if (typeof module !== "undefined") module.exports = globalThis.UNIT_TESTS;
