export type ViewMode = "plan" | "scene" | "split";
export type CatalogTab = "rooms" | "structure" | "floors" | "furniture" | "lighting" | "materials";
export type ItemType = "bed" | "desk" | "wardrobe" | "nightstand" | "rug" | "plant" | "lamp" | "window" | "door" | "panel" | "sofa" | "tv" | "chair" | "mirror" | "bench";
export type Lighting = "day" | "golden" | "night" | "studio";

export type RoomItem = {
  id: string;
  type: ItemType;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  rotation: number;
  color: string;
  material: string;
  locked?: boolean;
};

export type ProjectState = {
  id: string;
  projectName: string;
  roomName: string;
  width: number;
  depth: number;
  height: number;
  floor: string;
  floorColor: string;
  wallColor: string;
  lighting: Lighting;
  sunlight: number;
  lossMargin: number;
  items: RoomItem[];
  selectedId: string | null;
};

export const ITEM_META: Record<ItemType, { label: string; glyph: string; color: string; material: string; size: [number, number] }> = {
  bed: { label: "Cama queen", glyph: "BED", color: "#bf8068", material: "Linho areia", size: [1.8, 2.1] },
  desk: { label: "Escrivaninha", glyph: "DESK", color: "#caa47a", material: "Carvalho mel", size: [.95, .48] },
  wardrobe: { label: "Armário ripado", glyph: "ARM", color: "#8c6f58", material: "Ripa nogueira", size: [.58, 2.42] },
  nightstand: { label: "Criado-mudo", glyph: "SIDE", color: "#bd946b", material: "Carvalho mel", size: [.42, .42] },
  rug: { label: "Tapete bouclé", glyph: "RUG", color: "#766b7c", material: "Bouclé cinza", size: [2.32, 1.62] },
  plant: { label: "Costela-de-adão", glyph: "PLANT", color: "#587f67", material: "Cerâmica fosca", size: [.42, .42] },
  lamp: { label: "Luminária de piso", glyph: "LAMP", color: "#d9b86c", material: "Metal champagne", size: [.34, .34] },
  window: { label: "Janela ampla", glyph: "WIN", color: "#82a6bb", material: "Vidro claro", size: [1.34, .06] },
  door: { label: "Porta pivotante", glyph: "DOOR", color: "#745d4c", material: "Madeira natural", size: [.8, .08] },
  panel: { label: "Painel ripado", glyph: "PANEL", color: "#8c6f58", material: "Ripa nogueira", size: [.1, 2.8] },
  sofa: { label: "Poltrona", glyph: "SOFA", color: "#8c7180", material: "Bouclé vinho", size: [.82, .82] },
  tv: { label: "TV / painel", glyph: "TV", color: "#2d343b", material: "Vidro fumê", size: [1.4, .12] },
  chair: { label: "Cadeira", glyph: "CHR", color: "#ba8e6b", material: "Linho terracota", size: [.5, .5] },
  mirror: { label: "Espelho orgânico", glyph: "MIR", color: "#8da7ad", material: "Vidro fumê", size: [.55, .08] },
  bench: { label: "Banco de apoio", glyph: "BENCH", color: "#92715c", material: "Madeira natural", size: [1.2, .35] },
};

const seedItems: RoomItem[] = [
  { id: "bed-01", type: "bed", name: "Cama queen", x: 1.48, y: .62, w: 1.8, h: 2.1, z: .15, rotation: 0, color: "#bf8068", material: "Linho areia" },
  { id: "night-01", type: "nightstand", name: "Criado-mudo", x: .96, y: .78, w: .42, h: .42, z: .25, rotation: 0, color: "#bd946b", material: "Carvalho mel" },
  { id: "wardrobe-01", type: "wardrobe", name: "Armário ripado", x: .22, y: 1.08, w: .58, h: 2.42, z: .1, rotation: 0, color: "#8c6f58", material: "Ripa nogueira" },
  { id: "desk-01", type: "desk", name: "Escrivaninha", x: 3.05, y: .58, w: .95, h: .48, z: .74, rotation: 0, color: "#caa47a", material: "Carvalho mel" },
  { id: "plant-01", type: "plant", name: "Costela-de-adão", x: 3.58, y: 2.7, w: .42, h: .42, z: .32, rotation: 0, color: "#587f67", material: "Cerâmica fosca" },
  { id: "rug-01", type: "rug", name: "Tapete bouclé", x: 1.22, y: 1.12, w: 2.32, h: 1.62, z: .02, rotation: 0, color: "#766b7c", material: "Bouclé cinza" },
  { id: "window-01", type: "window", name: "Janela ampla", x: 1.42, y: 3.58, w: 1.34, h: .06, z: 1.46, rotation: 0, color: "#82a6bb", material: "Vidro claro" },
];

export const PRESETS = [
  { id: "aurora", projectName: "Apartamento Aurora", roomName: "Suíte principal", width: 4.2, depth: 3.8, floor: "Carvalho mel", floorColor: "#a78668", wallColor: "#d8d0c6", items: seedItems },
  { id: "horizonte", projectName: "Casa Horizonte", roomName: "Quarto estúdio", width: 4.4, depth: 3.7, floor: "Cimento queimado", floorColor: "#797d7e", wallColor: "#d9dcda", items: seedItems.map((item) => ({ ...item, id: `${item.id}-h`, x: Math.min(3.8, item.x + .12), color: item.type === "bed" ? "#b87963" : item.color })) },
];

export function makeState(preset = PRESETS[0]): ProjectState {
  return { ...preset, height: 2.7, lighting: "golden", sunlight: 68, lossMargin: 10, items: preset.items.map((item) => ({ ...item })), selectedId: preset.items[0]?.id ?? null };
}

export function metrics(state: ProjectState) {
  const floorArea = state.width * state.depth;
  const perimeter = (state.width + state.depth) * 2;
  const wallArea = perimeter * state.height;
  return { floorArea, perimeter, wallArea, withWaste: floorArea * (1 + state.lossMargin / 100), circulation: 82 };
}

export function commandToPatch(text: string): { reply: string; patch: Partial<ProjectState>; add?: ItemType } {
  const value = text.toLowerCase();
  const patch: Partial<ProjectState> = {};
  const replies: string[] = [];
  let add: ItemType | undefined;
  if (value.includes("cinza")) { patch.wallColor = "#9b9d9b"; replies.push("Paredes ajustadas para cinza quente."); }
  if (value.includes("carvalho") || value.includes("madeira")) { patch.floor = "Carvalho mel"; patch.floorColor = "#a78668"; replies.push("Piso definido como carvalho mel."); }
  if (value.includes("mesa") || value.includes("escrivaninha")) { add = "desk"; replies.push("Escrivaninha adicionada ao projeto."); }
  if (value.includes("luz") || value.includes("led") || value.includes("iluminação")) { patch.lighting = value.includes("quente") || value.includes("indireta") ? "golden" : "studio"; replies.push("Atmosfera de iluminação atualizada."); }
  if (value.includes("industrial")) { patch.wallColor = "#8e9293"; patch.floor = "Cimento queimado"; patch.floorColor = "#797d7e"; replies.push("Direção Industrial Contemporânea aplicada."); }
  if (value.includes("luxo")) { patch.wallColor = "#c7b9aa"; patch.floor = "Carvalho mel"; patch.floorColor = "#9b7458"; patch.lighting = "golden"; replies.push("Direção Luxo Quente aplicada."); }
  return { reply: replies.join(" ") || "Posso alterar paredes, piso, iluminação e inserir objetos. Tente: ‘cinza quente, piso carvalho e uma escrivaninha’. ", patch, add };
}
