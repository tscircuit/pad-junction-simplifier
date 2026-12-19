import { segmentToBoxMinDistance } from "@tscircuit/math-utils"

import type { Pad } from "./parsePadJunctionInput"
import {
  EPSILON,
  type Point,
  type PadJunctionContext,
  type PadT,
} from "./padJunctionTypes"

function distanceToObstacle(
  start: { x: number; y: number },
  end: { x: number; y: number },
  obstacle: Pad,
): number {
  if (!obstacle.ccwRotationDegrees) {
    return segmentToBoxMinDistance(start, end, obstacle)
  }
  const radians = (-obstacle.ccwRotationDegrees * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  const rotate = (point: { x: number; y: number }): { x: number; y: number } => {
    const dx = point.x - obstacle.center.x
    const dy = point.y - obstacle.center.y
    return {
      x: obstacle.center.x + dx * cos - dy * sin,
      y: obstacle.center.y + dx * sin + dy * cos,
    }
  }
  return segmentToBoxMinDistance(rotate(start), rotate(end), obstacle)
}

export function checkPadClearance(
  context: PadJunctionContext,
  t: PadT,
  segments: [Point, Point][],
  nets: Set<string>,
): string | null {
  const { runs, replacement } = t
  const { pad, width } = t.v
  const z = replacement.junction.z
  for (const obstacle of context.pads) {
    if (obstacle === pad || !obstacle.__zLayers.includes(z)) continue
    const sameNet = obstacle.connectedTo.some((identity) =>
      nets.has(context.getNet(identity)),
    )
    if (
      sameNet &&
      runs.some(
        (run) =>
          distanceToObstacle(run.cut, run.cut, obstacle) <= width / 2 + EPSILON,
      )
    )
      continue
    if (
      sameNet &&
      runs.some(
        (run) =>
          distanceToObstacle(run.cut, run.terminal, obstacle) <
          width / 2 - EPSILON,
      )
    )
      return "A removed run touches another connected pad"
    if (
      segments.some(
        ([start, end]) =>
          distanceToObstacle(start, end, obstacle) <
          width / 2 + context.clearance - EPSILON,
      )
    )
      return "Head or stem violates pad clearance"
  }
  return null
}
