import { expect, test } from "bun:test"
import { createObjectsWithZLayers } from "../../lib/createObjectsWithZLayers"
import { getUniqueValidZLayersFromLayerNames } from "../../lib/getUniqueValidZLayersFromLayerNames"
import { createPadJunctionFixture } from "../fixtures/createPadJunctionFixture"
import { solvePadJunction } from "../fixtures/solvePadJunction"

test("respects obstacle zLayers and rejects non-inner layer names", () => {
  expect(getUniqueValidZLayersFromLayerNames(["silk_0", "layer1"], 2)).toEqual(
    [],
  )
  expect(getUniqueValidZLayersFromLayerNames(["inner1"], 2)).toEqual([])
  expect(
    getUniqueValidZLayersFromLayerNames(
      ["top", "inner1", "inner2", "inner3", "bottom"],
      4,
    ),
  ).toEqual([0, 1, 2, 3])

  const mapped = createObjectsWithZLayers(
    [{ layers: [], zLayers: [1] }],
    2,
  )
  expect(mapped[0]!.__zLayers).toEqual([1])

  // A bottom-layer obstacle specified via public zLayers must not block a top-layer T.
  const input = createPadJunctionFixture()
  input.obstacles.push({
    type: "rect",
    obstacleId: "bottom-only-pad",
    center: { x: 0, y: 1.1 },
    width: 0.3,
    height: 0.3,
    layers: [],
    zLayers: [1],
    connectedTo: ["foreign"],
  })
  const solver = solvePadJunction(input)
  expect(solver.outcomes[0]?.outcome).toBe("accepted")
})
