import { describe, it, expect } from "vitest";
import { lineCells, routeTerrains, terrainAt } from "./world";
import { LOCATIONS } from "./content/locations";

describe("world", () => {
  it("traces a straight line and skips the start", () => {
    expect(lineCells({ x: 0, y: 0 }, { x: 3, y: 0 })).toEqual([{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }]);
    expect(lineCells({ x: 0, y: 0 }, { x: 2, y: 2 })).toEqual([{ x: 1, y: 1 }, { x: 2, y: 2 }]);
    expect(lineCells({ x: 2, y: 2 }, { x: 2, y: 2 })).toEqual([]);
  });

  it("ends on the destination cell in both directions", () => {
    const ab = lineCells({ x: 0, y: 0 }, { x: 4, y: 1 });
    expect(ab).toHaveLength(4);
    expect(ab[3]).toEqual({ x: 4, y: 1 });
    expect(lineCells({ x: 4, y: 1 }, { x: 0, y: 0 })).toHaveLength(4);
  });

  it("reads terrain from the map", () => {
    expect(terrainAt({ x: 1, y: 2 })).toBe("town");
    expect(terrainAt({ x: 5, y: 1 })).toBe("ruins");
    expect(terrainAt({ x: 99, y: 0 })).toBeUndefined();
  });

  it("lists the terrain from Haven Station to Rustfield Ruins", () => {
    const terrains = routeTerrains(LOCATIONS.haven_station, LOCATIONS.rustfield_ruins);
    expect(terrains).toHaveLength(4);
    expect(terrains[terrains.length - 1]).toBe("ruins");
  });
});
