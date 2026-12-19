import { getUniqueValidZLayers } from "./getUniqueValidZLayers"

export function getUniqueValidZLayersFromLayerNames(
  layerNames: readonly string[],
  layerCount: number,
): number[] {
  const zLayers: number[] = []
  for (const layerName of layerNames) {
    switch (layerName) {
      case "top":
        zLayers.push(0)
        break
      case "bottom":
        zLayers.push(layerCount - 1)
        break
      default: {
        const match = /^inner([1-9]\d*)$/.exec(layerName)
        if (!match) break
        const innerZ = Number(match[1])
        if (innerZ < layerCount - 1) zLayers.push(innerZ)
      }
    }
  }
  return getUniqueValidZLayers(zLayers, layerCount)
}
