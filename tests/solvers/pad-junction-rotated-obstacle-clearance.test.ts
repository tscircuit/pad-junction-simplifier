import { expect, test } from "bun:test"
import { createPadJunctionFixture } from "../fixtures/createPadJunctionFixture"
import { solvePadJunction } from "../fixtures/solvePadJunction"

test("rotated obstacles use exact rotated clearance instead of blocking unrelated pads", () => {
  // Distant rotated obstacle must not block simplification of an unrotated pad.
  const distantInput = createPadJunctionFixture()
  distantInput.obstacles.push({
    type: "rect",
    obstacleId: "far-rotated-pad",
    center: { x: 20, y: 20 },
    width: 1,
    height: 1,
    ccwRotationDegrees: 45,
    layers: ["top"],
    connectedTo: ["foreign"],
  })
  expect(solvePadJunction(distantInput).outcomes[0]?.outcome).toBe("accepted")

  // Nearby rotated obstacle whose 45-degree rotated corner intrudes into the
  // head/stem clearance must block simplification.
  // Head is at y = 1.2 (centerline), trace width = 0.2, clearance = 0.15 =>
  // required distance from head centerline is 0.25 (up to y = 1.45).
  // A 1x1 pad at (0, 2.0) unrotated has bottom edge at y = 1.5 (clear by 0.05),
  // but rotated 45 deg has bottom corner at y = 2.0 - sqrt(2)/2 ~= 1.293 (violates!).
  const unrotatedClear = createPadJunctionFixture()
  unrotatedClear.obstacles.push({
    type: "rect",
    obstacleId: "near-pad",
    center: { x: 0, y: 2.0 },
    width: 1,
    height: 1,
    layers: ["top"],
    connectedTo: ["foreign"],
  })
  expect(solvePadJunction(unrotatedClear).outcomes[0]?.outcome).toBe("accepted")

  const rotatedBlocking = createPadJunctionFixture()
  rotatedBlocking.obstacles.push({
    type: "rect",
    obstacleId: "near-rotated-pad",
    center: { x: 0, y: 2.0 },
    width: 1,
    height: 1,
    ccwRotationDegrees: 45,
    layers: ["top"],
    connectedTo: ["foreign"],
  })
  const rotatedOriginal = structuredClone(rotatedBlocking.hdRoutes)
  const blockedSolver = solvePadJunction(rotatedBlocking)
  expect(blockedSolver.outcomes[0]?.outcome).toBe("no_path")
  expect(blockedSolver.getOutput()).toEqual(rotatedOriginal)
})
