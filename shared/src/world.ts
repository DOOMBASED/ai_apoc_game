import { MAP_ROWS } from "./content/map";
import { TERRAINS } from "./content/terrains";
import type { Cell } from "./types";

// The cells crossed on a straight line from one cell to another.
// The start cell is not included; the end cell is.
export function lineCells(from: Cell, to: Cell): Cell[] {
  const cells: Cell[] = [];
  let x = from.x;
  let y = from.y;
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  const sx = from.x < to.x ? 1 : -1;
  const sy = from.y < to.y ? 1 : -1;
  let err = dx - dy;
  while (x !== to.x || y !== to.y) {
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
    cells.push({ x, y });
  }
  return cells;
}

export function terrainAt(cell: Cell): string | undefined {
  const symbol = MAP_ROWS[cell.y]?.[cell.x];
  if (symbol === undefined) return undefined;
  return Object.entries(TERRAINS).find(([, terrain]) => terrain.symbol === symbol)?.[0];
}

// The terrain of each cell entered on the way between two places. The last item is the destination.
export function routeTerrains(from: Cell, to: Cell): string[] {
  return lineCells(from, to).map((cell) => terrainAt(cell) ?? "wasteland");
}
