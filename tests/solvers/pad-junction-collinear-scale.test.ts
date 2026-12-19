import { expect, test } from "bun:test"
import { createPadJunctionFixture } from "../fixtures/createPadJunctionFixture"
import { solvePadJunction } from "../fixtures/solvePadJunction"

test("collinearity detection is scale-invariant for both short bends and long runs", () => {
  // Short near-terminal segment followed by a real lateral bend (450x EPSILON
  // off the initial ray) must NOT be merged into a straight run.
  const bentInput = createPadJunctionFixture()
  bentInput.hdRoutes[0]!.route = [
    { x: -2, y: 4, z: 0, pcb_port_id: "anchor0" },
    { x: -0.0005, y: 0.0011, z: 0 },
    { x: -0.0001, y: 0.0002, z: 0 },
    { x: 0, y: 0, z: 0, pcb_port_id: "target" },
  ]
  const bentOriginal = structuredClone(bentInput.hdRoutes)
  expect(solvePadJunction(bentInput).getOutput()).toEqual(bentOriginal)

  // Long collinear run with a sub-EPSILON perpendicular rounding delta (3.6e-8)
  // must still continue past an interior pad waypoint instead of breaking early.
  const longInput = createPadJunctionFixture()
  longInput.obstacles[0]!.width = 10
  longInput.obstacles[0]!.height = 10
  longInput.hdRoutes[0]!.route = [
    { x: -4, y: 8 + 8e-8, z: 0, pcb_port_id: "anchor0" },
    { x: -2, y: 4, z: 0 },
    { x: 0, y: 0, z: 0, pcb_port_id: "target" },
  ]
  longInput.hdRoutes[1]!.route = [
    { x: 4, y: 8, z: 0, pcb_port_id: "anchor1" },
    { x: 0, y: 0, z: 0, pcb_port_id: "target" },
  ]
  const longSolver = solvePadJunction(longInput)
  expect(longSolver.outcomes[0]?.outcome).toBe("accepted")
})
