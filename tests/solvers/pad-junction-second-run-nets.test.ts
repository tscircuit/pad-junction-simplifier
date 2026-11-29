import { ConnectivityMap } from "circuit-json-to-connectivity-map"
import { expect, test } from "bun:test"
import { minimumDistanceBetweenSegments } from "../../lib/minimumDistanceBetweenSegments"
import { createPadJunctionFixture } from "../fixtures/createPadJunctionFixture"
import { solvePadJunction } from "../fixtures/solvePadJunction"

test("preserves existing copper taps on the second V-arm regardless of route order", () => {
  for (const reverseOrder of [false, true]) {
    const input = createPadJunctionFixture()
    input.obstacles[0]!.width = 1
    input.obstacles[0]!.height = 1
    input.hdRoutes[0]!.rootConnectionName = undefined
    input.hdRoutes[1]!.rootConnectionName = "mst_branch_1"
    if (reverseOrder) {
      input.hdRoutes.reverse()
    }
    const tap = { x: 0.35, y: 0.7, z: 0 }
    input.otherHdRoutes = [
      {
        connectionName: "tap_on_second_arm",
        rootConnectionName: "mst_branch_1",
        traceThickness: 0.2,
        viaDiameter: 0.3,
        vias: [],
        route: [tap, { x: 2.5, y: 0.7, z: 0 }],
      },
    ]

    const solver = solvePadJunction(input)
    const minDist = Math.min(
      ...solver.getOutput().flatMap((route) =>
        route.route
          .slice(1)
          .map((pt, idx) =>
            minimumDistanceBetweenSegments(route.route[idx]!, pt, tap, tap),
          ),
      ),
    )
    expect(minDist).toBeLessThan(1e-8)
  }
})

test("simplifies V-junctions on multi-identity pads bridging separate connMap groups", () => {
  const input = createPadJunctionFixture()
  input.obstacles[0]!.connectedTo = ["port_a", "port_b"]
  input.hdRoutes[0]!.connectionName = "branch_a"
  input.hdRoutes[0]!.rootConnectionName = undefined
  input.hdRoutes[1]!.connectionName = "branch_b"
  input.hdRoutes[1]!.rootConnectionName = undefined
  input.connMap = new ConnectivityMap({
    net_a: ["port_a", "branch_a"],
    net_b: ["port_b", "branch_b"],
  })

  const solver = solvePadJunction(input)
  expect(solver.outcomes[0]?.outcome).toBe("accepted")
})
