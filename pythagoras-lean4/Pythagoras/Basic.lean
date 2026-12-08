/-!
# The Pythagorean theorem in Lean 4

This file proves the Pythagorean theorem in coordinate form.
Points and vectors live in the rational plane `Rat × Rat`, written here
as a small structure with two rational coordinates. Squared length
and the dot product are defined directly from the coordinates, so
nothing is hidden inside a library theorem: the proof below expands
the definitions and does the algebra in the open.

No Mathlib is needed. The only tools used are Lean core definitions
and the `grind` tactic, which checks commutative ring identities
using the hypotheses in context.
-/

/-- A point, or a vector, in the plane, with rational coordinates. -/
structure Vec where
  x : Rat
  y : Rat
deriving DecidableEq, Repr

namespace Vec

/-- Componentwise addition of vectors. -/
def add (u v : Vec) : Vec :=
  ⟨u.x + v.x, u.y + v.y⟩

/-- Componentwise subtraction. `sub A C` is the vector from `C` to `A`. -/
def sub (u v : Vec) : Vec :=
  ⟨u.x - v.x, u.y - v.y⟩

/-- The dot product. Two vectors are perpendicular exactly when this is 0. -/
def dot (u v : Vec) : Rat :=
  u.x * v.x + u.y * v.y

/-- Squared length of a vector. We work with squares throughout,
    because the theorem is a statement about squares and this avoids
    square roots entirely. -/
def normSq (u : Vec) : Rat :=
  u.x ^ 2 + u.y ^ 2

/-- Squared distance between two points. -/
def distSq (p q : Vec) : Rat :=
  normSq (sub p q)

/-- The algebraic heart of the theorem.

If `u` and `v` are perpendicular (dot product zero), then the
squared length of their sum is the sum of their squared lengths.

Expanding both sides shows why: the left side produces the two
squared lengths plus twice the dot product, and the dot product
term vanishes by hypothesis. -/
theorem normSq_add_of_dot_eq_zero (u v : Vec) (h : dot u v = 0) :
    normSq (add u v) = normSq u + normSq v := by
  unfold normSq add dot at *
  grind

/-- The Pythagorean theorem for a triangle.

Let `A`, `B`, `C` be points in the plane, and suppose the angle at
`C` is a right angle. In coordinates, a right angle at `C` means the
vectors from `C` to `A` and from `C` to `B` have dot product zero.
Then the squared length of the hypotenuse `AB` equals the sum of
the squared lengths of the two legs `CA` and `CB`. -/
theorem pythagoras (A B C : Vec)
    (h : dot (sub A C) (sub B C) = 0) :
    distSq A B = distSq A C + distSq B C := by
  unfold distSq normSq sub dot at *
  grind

/-- A concrete sanity check: the classic 3, 4, 5 triangle.
The hypotenuse from `(0, 0)` to `(3, 4)` has squared length 25,
and `3 ^ 2 + 4 ^ 2 = 25`. -/
example : distSq ⟨3, 4⟩ ⟨0, 0⟩ = 25 := by
  unfold distSq normSq sub
  grind

example :
    distSq ⟨3, 4⟩ ⟨0, 0⟩ = distSq ⟨3, 0⟩ ⟨0, 0⟩ + distSq ⟨0, 4⟩ ⟨0, 0⟩ := by
  unfold distSq normSq sub
  grind

end Vec

-- Ask Lean which axioms the proof depends on. The output lists only
-- standard Lean axioms (or none), and in particular no `sorryAx`,
-- which is the marker Lean inserts for a proof containing `sorry`.
#print axioms Vec.pythagoras
