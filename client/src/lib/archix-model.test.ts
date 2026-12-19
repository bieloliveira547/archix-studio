import { describe, expect, it } from "vitest";
import { calculateMetrics, makeState, parseCopilotCommand, PRESETS } from "./archix-model";

describe("ARCHIX project model", () => {
  it("calculates room areas with configurable waste margin", () => {
    const state = makeState(PRESETS[0]);
    const metrics = calculateMetrics(state);
    expect(metrics.floorArea).toBeCloseTo(15.96);
    expect(metrics.perimeter).toBeCloseTo(16);
    expect(metrics.floorWithWaste).toBeCloseTo(17.556);
    expect(metrics.wallArea).toBeGreaterThan(40);
  });

  it("keeps a serializable seed with selectable objects", () => {
    const state = makeState();
    const restored = JSON.parse(JSON.stringify(state));
    expect(restored.items.length).toBeGreaterThanOrEqual(5);
    expect(restored.selectedId).toBe(state.items[0].id);
  });

  it("maps a natural language brief into reversible patches", () => {
    const command = parseCopilotCommand("mude as paredes para cinza quente, piso carvalho mel, adicione uma escrivaninha e iluminação indireta");
    expect(command.patch.wallColor).toBe("#9b9d9b");
    expect(command.patch.floor).toBe("Carvalho mel");
    expect(command.patch.lighting).toBe("golden");
    expect(command.add).toBe("desk");
    expect(command.reply).toContain("Escrivaninha");
  });

  it("returns a safe instruction for unsupported requests", () => {
    const command = parseCopilotCommand("faça algo inesperado");
    expect(command.patch).toEqual({});
    expect(command.add).toBeUndefined();
    expect(command.reply).toContain("Posso ajustar");
  });
});
