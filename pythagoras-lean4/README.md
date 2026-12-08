# The Pythagorean theorem, proved in Lean 4 and explained

This repository contains a complete Lean 4 proof of the Pythagorean
theorem, plus a plain English explanation of the proof, a beginner
introduction to Lean, and a short tour of where Lean is used.

## Versions and how to check the proof

- Lean: `leanprover/lean4:v4.36.0` (pinned in `lean-toolchain`)
- Mathlib: not used. This proof needs only Lean core, so there are
  no dependencies to download and nothing to take on trust from a
  library. That is a deliberate choice, explained below.
- Build tool: Lake, which ships with Lean.

To check everything yourself:

```bash
lake build
```

If the command finishes with no errors, every proof in the project
has been verified by Lean. The last line of `Pythagoras/Basic.lean`
also asks Lean to print the axioms the main theorem depends on, so
the build output shows that the proof uses no `sorry` and no new
axioms. A proof containing `sorry` would list `sorryAx` there.

## 1. The statement

The theorem is stated in coordinates. A point in the plane is a pair
of rational numbers:

```lean
structure Vec where
  x : Rat
  y : Rat
```

Two definitions do all the geometric work:

```lean
def dot (u v : Vec) : Rat :=
  u.x * v.x + u.y * v.y

def normSq (u : Vec) : Rat :=
  u.x ^ 2 + u.y ^ 2
```

The dot product `dot u v` measures how much two vectors point in the
same direction. It is zero exactly when the vectors are
perpendicular, which is how a right angle is expressed in
coordinates. The value `normSq u` is the squared length of `u`. We
work with squared lengths everywhere because the Pythagorean theorem
is a statement about squares, and this avoids square roots.

The main theorem says: if the angle at `C` in triangle `ABC` is a
right angle, then the squared hypotenuse equals the sum of the
squared legs.

```lean
theorem pythagoras (A B C : Vec)
    (h : dot (sub A C) (sub B C) = 0) :
    distSq A B = distSq A C + distSq B C
```

Here `sub A C` is the vector from `C` to `A`, `sub B C` is the
vector from `C` to `B`, the hypothesis `h` says those two vectors
are perpendicular, and `distSq P Q` is the squared distance between
points `P` and `Q`.

## 2. How the proof works, step by step

### The one idea

Everything rests on a single algebraic fact. For any two vectors
`u` and `v`, expanding the squared length of their sum gives:

```text
|u + v|^2 = |u|^2 + 2 (u . v) + |v|^2
```

This is the familiar expansion of `(a + b)^2`, done once for the
x-coordinates and once for the y-coordinates, then regrouped. The
middle term is twice the dot product. So when `u` and `v` are
perpendicular, the dot product is zero, the middle term disappears,
and what remains is exactly Pythagoras:

```text
|u + v|^2 = |u|^2 + |v|^2
```

Geometrically: place the two legs of the right triangle head to
tail. Because they are perpendicular, the combined displacement is
the hypotenuse, and the cross term that would normally appear when
squaring a sum is killed by the right angle.

### Mapping the idea to the Lean code

The lemma `normSq_add_of_dot_eq_zero` is the algebraic heart:

```lean
theorem normSq_add_of_dot_eq_zero (u v : Vec) (h : dot u v = 0) :
    normSq (add u v) = normSq u + normSq v := by
  unfold normSq add dot at *
  grind
```

Line by line:

1. The first line states the claim and names the hypothesis `h`,
   which says the dot product is zero.
2. `unfold normSq add dot at *` replaces every defined name with its
   definition, in both the goal and the hypothesis. After this step
   there is no geometry left, only rational arithmetic: the goal is
   an equation in `u.x`, `u.y`, `v.x`, `v.y`, and `h` says
   `u.x * v.x + u.y * v.y = 0`.
3. `grind` is a Lean tactic that proves goals in commutative ring
   arithmetic using the hypotheses in context. It expands the
   squares, collects terms, and uses `h` to cancel the cross term.
   This is the same expansion a human would do on paper, carried
   out mechanically and then double checked by the Lean kernel.

The main theorem `pythagoras` is then the same computation dressed
as a triangle. Unfolding `distSq`, `normSq`, `sub`, and `dot` turns
the statement into a polynomial identity in the six coordinates of
`A`, `B`, and `C`, valid whenever the right angle hypothesis holds.
Again `grind` performs the expansion and cancellation. The reason
it works is the same as before: the only terms that could spoil the
equality are multiples of the dot product of the two legs, and the
hypothesis says that dot product is zero.

### Why coordinates, and why rationals?

A synthetic geometry proof (drawing squares on the sides and
comparing areas) is beautiful, but formalizing area arguments from
scratch is long. The coordinate proof above is short, complete, and
shows every step. Rational coordinates are enough because the
identity is pure algebra: it holds over any commutative ring, and
the rationals are available in Lean core without extra libraries.
The same proof works verbatim for real coordinates once Mathlib is
available, with `Real` in place of `Rat`.

### Sanity check

The file ends with the classic 3, 4, 5 triangle as a concrete
example, checked by unfolding the definitions and letting
`grind` verify the arithmetic. The squared hypotenuse is 25, and 9 + 16 = 25.

## 3. How Lean works, for beginners

### What a proof assistant is

A proof assistant is a program that checks mathematical proofs the
way a compiler checks code. You write definitions, statements, and
proofs in a formal language. The assistant verifies that every step
follows the rules of logic. If it accepts your file, the proof is
correct, not probably correct, and not correct modulo a gap a human
reader might have missed. The trade off is that you must be fully
explicit: Lean accepts nothing on the basis of "this is obvious".

### Types and propositions

Lean is built on type theory. Every expression has a type, such as
`Rat` (the rational numbers) or `Vec` (our points). The key idea is
that propositions are also types. The statement `distSq A B =
distSq A C + distSq B C` is a type, and a proof of the theorem is a
value of that type. Writing a proof means constructing such a value.
This is why a theorem statement and a function definition look so
similar in Lean: a proof that "for all `A B C`, if `h` then the
equation holds" really is a function taking `A`, `B`, `C`, and a
proof of `h`, and returning a proof of the equation.

### Tactics

Most proofs are written with tactics, which are commands that
transform the goal step by step. In this file, `unfold` rewrites the
goal using definitions, `grind` solves arithmetic goals, and
Tactics
are just programs that build proof terms. They can be clever or
dumb, but they cannot cheat, because whatever they produce is
checked afterwards.

### The kernel

That final check is done by the kernel, a small, trusted core of
Lean. The kernel re-verifies every proof term from scratch against
the basic rules. All the fancy automation sits outside the kernel,
so a bug in a tactic can make a proof fail, but it cannot make a
false theorem pass. This is also why `sorry` is detectable: it
inserts a special axiom, `sorryAx`, and `#print axioms` exposes it.
Our proof prints no such axiom.

### What Mathlib is

Mathlib is the large community library of formalized mathematics for
Lean: algebra, analysis, geometry, number theory, and much more,
with over a million lines of definitions and theorems. Most serious
Lean projects depend on it. This proof deliberately does not,
because the coordinate argument needs only core arithmetic, and a
dependency free proof is easier for a reader to audit end to end.
With Mathlib, one could instead state the theorem for a general
inner product space, where the same expansion
`|u + v|^2 = |u|^2 + 2 <u, v> + |v|^2` is the whole proof.

## 4. Where Lean is used beyond this

- **Research mathematics.** Large formalization projects have
  verified deep results in Lean, including the perfectoid spaces
  work led by Peter Scholze, the Liquid Tensor Experiment, and
  ongoing efforts to formalize Fermat's Last Theorem. Terence Tao
  has used Lean to formalize parts of his own research, including a
  proof of the polynomial Freiman Ruzsa conjecture.
- **Software verification.** Lean is used to prove correctness of
  compilers, cryptographic implementations, and systems code, where
  a bug is expensive and testing alone cannot cover every case.
  Amazon Web Services uses Lean based tools in its automated
  reasoning work for cloud infrastructure.
- **Hardware verification.** The same proof checking idea applies
  to circuits and processor designs, where formal guarantees beat
  simulation for finding corner case bugs.
- **Cryptography.** Protocols and primitives are formalized so that
  security properties are proved rather than argued informally.
- **AI theorem proving.** Lean is the main environment for machine
  learning systems that learn to prove theorems, because the kernel
  gives an unambiguous reward signal: a proof either checks or it
  does not. Systems such as AlphaProof have solved olympiad level
  problems in Lean.
- **Teaching.** Lean is used in university courses to teach proof
  writing with immediate, mechanical feedback. Students learn
  quickly that every step must be justified, because the computer
  insists on it.

## Files

- `Pythagoras/Basic.lean`: the definitions, the lemma, the main
  theorem, the 3, 4, 5 example, and the axiom check.
- `Pythagoras.lean`: the library root that imports the above.
- `lakefile.toml` and `lean-toolchain`: build configuration and the
  pinned Lean version.
