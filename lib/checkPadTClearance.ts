import {
  type Point,
  type PadJunctionContext,
  type PadT,
} from "./padJunctionTypes"
import { checkPadClearance } from "./checkPadClearance"
import { checkCopperClearance } from "./checkCopperClearance"
import { checkBoardClearance } from "./checkBoardClearance"

export function checkPadTClearance(
  context: PadJunctionContext,
  t: PadT,
): string | null {
  const { runs, replacement } = t
  const { junction } = replacement
  const segments: [Point, Point][] = [
    [runs[0].cut, runs[1].cut],
    [junction, runs[0].terminal],
    [junction, runs[1].terminal],
  ]
  const nets = new Set<string>()
  for (const identity of t.v.pad.connectedTo) {
    nets.add(context.getNet(identity))
  }
  for (const run of runs) {
    const route = context.output[run.routeIndex]
    if (!route) continue
    nets.add(context.getNet(route.connectionName))
    if (route.rootConnectionName) {
      nets.add(context.getNet(route.rootConnectionName))
    }
  }
  return (
    checkPadClearance(context, t, segments, nets) ??
    checkCopperClearance(context, t, segments, nets) ??
    checkBoardClearance(context, t.v.width, segments)
  )
}
