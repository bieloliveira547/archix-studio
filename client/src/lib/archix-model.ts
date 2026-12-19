export type ViewMode = "2d" | "3d" | "split" | "before";
export type CatalogTab = "rooms" | "structure" | "floors" | "furniture" | "light" | "materials";
export type ItemType = "bed" | "desk" | "wardrobe" | "nightstand" | "rug" | "plant" | "lamp" | "window" | "door" | "panel";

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
  accentColor: string;
  lighting: "day" | "golden" | "night" | "studio";
  sunlight: number;
  lossMargin: number;
  items: RoomItem[];
  selectedId: string | null;
  updatedAt: string;
};

export type ProjectPreset = Pick<ProjectState, "id" | "projectName" | "roomName" | "width" | "depth" | "items" | "floor" | "floorColor" | "wallColor">;

export const ITEM_STYLES: Record<ItemType, { icon: string; color: string; defaultMaterial: string }> = {
  bed: { icon: "BED", color: "#bf8068", defaultMaterial: "Linho areia" },
  desk: { icon: "DESK", color: "#caa47a", defaultMaterial: "Carvalho mel" },
  wardrobe: { icon: "ARM", color: "#a98f7b", defaultMaterial: "MDF fendi" },
  nightstand: { icon: "SIDE", color: "#bd946b", defaultMaterial: "Carvalho mel" },
  rug: { icon: "RUG", color: "#766b7c", defaultMaterial: "Bouclé cinza" },
  plant: { icon: "PLANT", color: "#587f67", defaultMaterial: "Cerâmica fosca" },
  lamp: { icon: "LAMP", color: "#d9b86c", defaultMaterial: "Metal champagne" },
  window: { icon: "WIN", color: "#82a6bb", defaultMaterial: "Vidro claro" },
  door: { icon: "DOOR", color: "#745d4c", defaultMaterial: "Madeira natural" },
  panel: { icon: "PANEL", color: "#8c6f58", defaultMaterial: "Ripa nogueira" },
};

const baseItems: RoomItem[] = [
  { id: "bed-01", type: "bed", name: "Cama queen", x: 1.48, y: 0.62, w: 1.8, h: 2.1, z: 0.15, rotation: 0, color: "#bf8068", material: "Linho areia" },
  { id: "night-01", type: "nightstand", name: "Criado-mudo", x: 0.96, y: 0.78, w: 0.42, h: 0.42, z: 0.25, rotation: 0, color: "#bd946b", material: "Carvalho mel" },
  { id: "wardrobe-01", type: "wardrobe", name: "Armário ripado", x: 0.22, y: 1.08, w: 0.58, h: 2.42, z: 0.1, rotation: 0, color: "#8c6f58", material: "Ripa nogueira" },
  { id: "desk-01", type: "desk", name: "Escrivaninha", x: 3.05, y: 0.58, w: 0.95, h: 0.48, z: 0.74, rotation: 0, color: "#caa47a", material: "Carvalho mel" },
  { id: "plant-01", type: "plant", name: "Costela-de-adão", x: 3.58, y: 2.7, w: 0.42, h: 0.42, z: 0.32, rotation: 0, color: "#587f67", material: "Cerâmica fosca" },
  { id: "rug-01", type: "rug", name: "Tapete bouclé", x: 1.22, y: 1.12, w: 2.32, h: 1.62, z: 0.02, rotation: 0, color: "#766b7c", material: "Bouclé cinza" },
  { id: "window-01", type: "window", name: "Janela", x: 1.42, y: 3.58, w: 1.34, h: 0.06, z: 1.46, rotation: 0, color: "#82a6bb", material: "Vidro claro" },
];

const studioItems: RoomItem[] = [
  { id: "bed-02", type: "bed", name: "Cama casal", x: 1.15, y: 0.72, w: 1.6, h: 2.0, z: 0.15, rotation: 0, color: "#b87963", material: "Linho terracota" },
  { id: "desk-02", type: "desk", name: "Bancada de trabalho", x: 3.05, y: 0.38, w: 1.1, h: 0.52, z: 0.74, rotation: 0, color: "#9b765e", material: "Madeira natural" },
  { id: "wardrobe-02", type: "wardrobe", name: "Armário claro", x: 0.2, y: 0.72, w: 0.56, h: 2.35, z: 0.1, rotation: 0, color: "#c4b4a0", material: "MDF fendi" },
  { id: "rug-02", type: "rug", name: "Tapete grafite", x: 0.94, y: 1.02, w: 2.15, h: 1.64, z: 0.02, rotation: 0, color: "#59616a", material: "Bouclé cinza" },
  { id: "lamp-02", type: "lamp", name: "Luminária de piso", x: 3.62, y: 2.74, w: 0.34, h: 0.34, z: 1.45, rotation: 0, color: "#d9b86c", material: "Metal champagne" },
  { id: "window-02", type: "window", name: "Janela ampla", x: 1.42, y: 3.56, w: 1.46, h: 0.06, z: 1.5, rotation: 0, color: "#82a6bb", material: "Vidro claro" },
];

export const PRESETS: ProjectPreset[] = [
  { id: "aurora", projectName: "Apartamento Aurora", roomName: "Suíte principal", width: 4.2, depth: 3.8, items: baseItems, floor: "Carvalho mel", floorColor: "#a78668", wallColor: "#d8d0c6" },
  { id: "studio", projectName: "Casa Horizonte", roomName: "Quarto estúdio", width: 4.4, depth: 3.7, items: studioItems, floor: "Cimento queimado", floorColor: "#797d7e", wallColor: "#d9dcda" },
];

export function makeState(preset: ProjectPreset = PRESETS[0]): ProjectState {
  return {
    ...preset,
    height: 2.7,
    accentColor: "#c8865d",
    lighting: "golden",
    sunlight: 68,
    lossMargin: 10,
    items: preset.items.map((item) => ({ ...item })),
    selectedId: preset.items[0]?.id ?? null,
    updatedAt: new Date().toISOString(),
  };
}

export function calculateMetrics(state: ProjectState) {
  const floorArea = state.width * state.depth;
  const perimeter = (state.width + state.depth) * 2;
  const wallArea = perimeter * state.height;
  const floorWithWaste = floorArea * (1 + state.lossMargin / 100);
  const wallWithWaste = wallArea * (1 + state.lossMargin / 100);
  const openArea = state.items.filter((item) => item.type === "window" || item.type === "door").reduce((sum, item) => sum + item.w * Math.max(item.h, 0.08), 0);
  return {
    floorArea,
    perimeter,
    wallArea: Math.max(wallArea - openArea, 0),
    floorWithWaste,
    wallWithWaste,
    objectCount: state.items.length,
  };
}

export function itemLabel(type: ItemType) {
  return ({ bed: "Cama", desk: "Escrivaninha", wardrobe: "Armário", nightstand: "Criado-mudo", rug: "Tapete", plant: "Planta", lamp: "Luminária", window: "Janela", door: "Porta", panel: "Painel" } as Record<ItemType, string>)[type];
}

export function materialFor(type: ItemType) {
  return ITEM_STYLES[type].defaultMaterial;
}

export function parseCopilotCommand(text: string): { reply: string; patch: Partial<ProjectState>; add?: ItemType } {
  const normalized = text.toLowerCase();
  const patch: Partial<ProjectState> = {};
  const replies: string[] = [];
  let add: ItemType | undefined;

  if (normalized.includes("cinza") || normalized.includes("gray")) {
    patch.wallColor = "#9b9d9b";
    replies.push("Paredes ajustadas para cinza quente.");
  }
  if (normalized.includes("carvalho") || normalized.includes("madeira")) {
    patch.floor = "Carvalho mel";
    patch.floorColor = "#a78668";
    replies.push("Piso definido como carvalho mel.");
  }
  if (normalized.includes("escrivaninha") || normalized.includes("mesa")) {
    add = "desk";
    replies.push("Escrivaninha adicionada próxima à janela.");
  }
  if (normalized.includes("luz") || normalized.includes("iluminação") || normalized.includes("led")) {
    patch.lighting = normalized.includes("quente") || normalized.includes("indireta") ? "golden" : "studio";
    replies.push("Cena de iluminação atualizada para uma atmosfera confortável.");
  }
  if (normalized.includes("minimal") || normalized.includes("escandinavo")) {
    patch.wallColor = "#e4e1da";
    patch.floor = "Carvalho mel";
    patch.floorColor = "#b59a7b";
    replies.push("Direção Minimalista Escandinava aplicada como ponto de partida.");
  }

  return { reply: replies.length ? replies.join(" ") : "Posso ajustar paredes, piso, iluminação ou inserir objetos. Tente: ‘paredes cinza quente, piso carvalho e adicione uma escrivaninha’. ", patch, add };
}
