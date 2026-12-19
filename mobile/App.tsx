import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import {
  CatalogTab,
  commandToPatch,
  ITEM_META,
  ItemType,
  Lighting,
  makeState,
  metrics,
  PRESETS,
  ProjectState,
  RoomItem,
  ViewMode,
} from "./src/model";

const copper = "#c8865d";
const blue = "#75a8ff";
const bg = "#0e1115";
const panel = "#171c22";
const panel2 = "#202831";
const line = "#2b3540";
const muted = "#81909c";
const text = "#edf1f4";
const STORAGE_KEY = "archix-mobile-project";

function Button({ label, onPress, active = false, small = false }: { label: string; onPress?: () => void; active?: boolean; small?: boolean }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.button, active && styles.buttonActive, small && styles.buttonSmall, pressed && styles.pressed]}><Text style={[styles.buttonText, active && styles.buttonTextActive]}>{label}</Text></Pressable>;
}

function Header({ state, view, setView, undo, redo, canUndo, canRedo, onSave, onMenu }: { state: ProjectState; view: ViewMode; setView: (view: ViewMode) => void; undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean; onSave: () => void; onMenu: () => void }) {
  const { width } = useWindowDimensions();
  return <View style={styles.header}><View style={styles.brandRow}><View style={styles.brandMark}><Text style={styles.brandMarkText}>+</Text></View><View><Text style={styles.brand}>ARCHIX</Text><Text style={styles.kicker}>STUDIO / MOBILE</Text></View>{width >= 390 && <View style={styles.headerRoom}><Text style={styles.headerProject}>{state.projectName}</Text><Text style={styles.headerRoomText}>{state.roomName}</Text></View>}</View><View style={styles.headerActions}><Button label="‹" onPress={undo} small={!canUndo} /><Button label="›" onPress={redo} small={!canRedo} /><Button label="Salvar" onPress={onSave} active /><Button label="•••" onPress={onMenu} small /></View><View style={styles.viewTabs}>{([['plan', 'Planta'], ['scene', '3D'], ['split', 'Split']] as [ViewMode, string][]).map(([key, label]) => <Pressable key={key} onPress={() => setView(key)} style={[styles.viewTab, view === key && styles.viewTabActive]}><Text style={[styles.viewTabText, view === key && styles.viewTabTextActive]}>{label}</Text></Pressable>)}</View></View>;
}

function RoomCanvas({ state, view, onSelect }: { state: ProjectState; view: ViewMode; onSelect: (id: string) => void }) {
  const { width: screenWidth } = useWindowDimensions();
  const renderPlan = (compact = false) => <View style={[styles.planCanvas, compact && styles.planCompact]}><View style={[styles.planRoom, { backgroundColor: `${state.floorColor}55`, borderColor: state.wallColor }]}><View style={[styles.planWall, styles.planWallTop, { backgroundColor: state.wallColor }]} /><View style={[styles.planWall, styles.planWallLeft, { backgroundColor: state.wallColor }]} /><View style={[styles.planWall, styles.planWallRight, { backgroundColor: state.wallColor }]} /><View style={[styles.planWall, styles.planWallBottom, { backgroundColor: state.wallColor }]} />{state.items.map((item) => { const isSelected = item.id === state.selectedId; return <Pressable key={item.id} onPress={() => onSelect(item.id)} style={[styles.planObject, { left: `${10 + (item.x / state.width) * 76}%`, top: `${8 + (item.y / state.depth) * 78}%`, width: `${Math.max(8, (item.w / state.width) * 76)}%`, height: `${Math.max(5, (item.h / state.depth) * 78)}%`, backgroundColor: item.color }, isSelected && styles.planObjectSelected]}><Text style={styles.objectGlyph}>{ITEM_META[item.type].glyph}</Text></Pressable>; })}</View><View style={styles.planCompass}><Text style={styles.cota}>N</Text><Text style={styles.cota}>{state.width.toFixed(2)} m</Text><Text style={styles.cota}>{state.depth.toFixed(2)} m</Text></View></View>;
  const renderScene = () => <View style={[styles.sceneCanvas, state.lighting === "night" && styles.sceneNight, state.lighting === "studio" && styles.sceneStudio]}><View style={[styles.sceneBackWall, { backgroundColor: state.wallColor }]}><View style={styles.sceneWindow} /></View><View style={[styles.sceneFloor, { backgroundColor: state.floorColor }]} />{state.items.map((item) => { const isSelected = item.id === state.selectedId; return <Pressable key={item.id} onPress={() => onSelect(item.id)} style={[styles.sceneObject, { left: `${11 + (item.x / state.width) * 66}%`, top: `${55 + (item.y / state.depth) * 22}%`, width: `${Math.max(10, (item.w / state.width) * 66)}%`, height: `${Math.max(7, (item.h / state.depth) * 22)}%`, backgroundColor: item.color }, isSelected && styles.sceneObjectSelected]}><Text style={styles.sceneGlyph}>{ITEM_META[item.type].glyph}</Text></Pressable>; })}<View style={styles.sceneCaption}><Text style={styles.micro}>PERSPECTIVA AO VIVO · ESCALA 1:25</Text><Text style={styles.micro}>☼ {state.sunlight}%</Text></View></View>;
  return <View style={styles.canvasSection}><View style={styles.canvasHeader}><View><Text style={styles.kicker}>{view === "plan" ? "DOCUMENTAÇÃO" : "VISUALIZAÇÃO"}</Text><Text style={styles.canvasTitle}>{view === "plan" ? "Planta baixa" : view === "scene" ? "Perspectiva do ambiente" : "Planta + perspectiva"}</Text></View><Text style={styles.paneTag}>{state.items.length} OBJETOS</Text></View>{view === "split" ? <View style={[styles.splitCanvas, screenWidth < 420 && styles.splitCanvasNarrow]}><View style={styles.splitPane}>{renderPlan(true)}</View><View style={styles.splitPane}>{renderScene()}</View></View> : view === "plan" ? renderPlan() : renderScene()}<View style={styles.canvasFooter}><Text style={styles.micro}>GRID 10 CM</Text><Text style={styles.micro}>SELECIONE UM ELEMENTO PARA EDITAR</Text></View></View>;
}

function Metrics({ state }: { state: ProjectState }) { const data = metrics(state); return <View style={styles.metrics}>{[[data.floorArea.toFixed(2), "m² piso"], [data.perimeter.toFixed(2), "m perímetro"], [data.withWaste.toFixed(2), "m² + perda"], [String(state.items.length), "elementos"]].map(([value, label]) => <View key={label} style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>)}</View>; }

const catalogData: Record<CatalogTab, { label: string; items: { type?: ItemType; label: string; detail: string; color?: string }[] }> = {
  rooms: { label: "Cômodos", items: [{ label: "Suíte principal", detail: "4,20 × 3,80 m" }, { label: "Quarto estúdio", detail: "4,40 × 3,70 m" }, { label: "Quarto solteiro", detail: "3,20 × 3,00 m" }, { label: "Suíte compacta", detail: "3,60 × 3,20 m" }] },
  structure: { label: "Estrutura", items: [{ type: "window", label: "Janela ampla", detail: "1,34 m" }, { type: "door", label: "Porta pivotante", detail: "0,80 m" }, { type: "panel", label: "Painel ripado", detail: "parede destaque" }, { type: "mirror", label: "Espelho orgânico", detail: "0,55 m" }] },
  floors: { label: "Pisos & tetos", items: [{ label: "Carvalho mel", detail: "régua · natural", color: "#a78668" }, { label: "Cimento queimado", detail: "monolítico · fosco", color: "#797d7e" }, { label: "Porcelanato areia", detail: "80 × 80 cm", color: "#d1c4b4" }, { label: "Carpete mineral", detail: "conforto · acústico", color: "#77747c" }] },
  furniture: { label: "Mobília", items: (['bed', 'desk', 'wardrobe', 'nightstand', 'rug', 'plant', 'sofa', 'tv', 'chair', 'bench'] as ItemType[]).map((type) => ({ type, label: ITEM_META[type].label, detail: `${ITEM_META[type].size[0].toFixed(2)} × ${ITEM_META[type].size[1].toFixed(2)} m`, color: ITEM_META[type].color })) },
  lighting: { label: "Iluminação", items: [{ type: "lamp", label: "Luminária de piso", detail: "2700 K · quente", color: "#d9b86c" }, { label: "Fita LED indireta", detail: "2700 K · embutida", color: "#e2b86a" }, { label: "Spot direcionável", detail: "3000 K · 8 W", color: "#a7c5ff" }, { label: "Abajur de mesa", detail: "2400 K · difuso", color: "#f0cb8b" }] },
  materials: { label: "Materiais", items: [{ label: "Linho areia", detail: "fosco", color: "#bfaa9a" }, { label: "MDF fendi", detail: "acetinado", color: "#b9aa9c" }, { label: "Ripa nogueira", detail: "madeira natural", color: "#8c6f58" }, { label: "Metal champagne", detail: "escovado", color: "#d9b86c" }, { label: "Vidro fumê", detail: "reflexivo", color: "#46525a" }] },
};

function CatalogModal({ visible, tab, setTab, onAdd, onFloor, onPreset, onClose }: { visible: boolean; tab: CatalogTab; setTab: (tab: CatalogTab) => void; onAdd: (type: ItemType) => void; onFloor: (name: string, color: string) => void; onPreset: (index: number) => void; onClose: () => void }) {
  const { width: screenWidth } = useWindowDimensions();
  const compactGrid = screenWidth < 380;
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalBackdrop}><View style={styles.bottomSheet}><View style={styles.sheetHandle} /><View style={styles.sheetHeader}><View><Text style={styles.kicker}>BIBLIOTECA COMPLETA</Text><Text style={styles.sheetTitle}>Catálogo & estilos</Text></View><Button label="Fechar" onPress={onClose} small /></View><ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>{(Object.keys(catalogData) as CatalogTab[]).map((key) => <Pressable key={key} onPress={() => setTab(key)} style={[styles.categoryChip, tab === key && styles.categoryChipActive]}><Text style={[styles.categoryText, tab === key && styles.categoryTextActive]}>{catalogData[key].label}</Text></Pressable>)}</ScrollView><ScrollView contentContainerStyle={styles.catalogGrid}>{catalogData[tab].items.map((entry, index) => <Pressable key={`${entry.label}-${index}`} onPress={() => { if (entry.type) onAdd(entry.type); else if (tab === "floors") onFloor(entry.label, entry.color ?? "#a78668"); else if (tab === "rooms") onPreset(index); }} style={({ pressed }) => [styles.catalogCard, compactGrid && styles.catalogCardCompact, pressed && styles.pressed]}><View style={[styles.catalogSwatch, { backgroundColor: entry.color ?? panel2 }]}><Text style={styles.catalogGlyph}>{entry.type ? ITEM_META[entry.type].glyph : entry.label.slice(0, 1)}</Text></View><Text style={styles.cardTitle}>{entry.label}</Text><Text style={styles.cardDetail}>{entry.detail}</Text><Text style={styles.addMark}>+</Text></Pressable>)}</ScrollView></View></View></Modal>;
}

function InspectorModal({ visible, state, selected, onUpdate, onLighting, onDuplicate, onDelete, onClose }: { visible: boolean; state: ProjectState; selected?: RoomItem; onUpdate: (patch: Partial<RoomItem>) => void; onLighting: (lighting: Lighting) => void; onDuplicate: () => void; onDelete: () => void; onClose: () => void }) {
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalBackdrop}><View style={styles.bottomSheet}><View style={styles.sheetHandle} /><View style={styles.sheetHeader}><View><Text style={styles.kicker}>PROPRIEDADES</Text><Text style={styles.sheetTitle}>Inspetor contextual</Text></View><Button label="Fechar" onPress={onClose} small /></View>{selected ? <ScrollView><View style={styles.selectedRow}><View style={[styles.selectedSwatch, { backgroundColor: selected.color }]}><Text style={styles.catalogGlyph}>{ITEM_META[selected.type].glyph}</Text></View><View><Text style={styles.cardTitle}>{selected.name}</Text><Text style={styles.cardDetail}>{ITEM_META[selected.type].label} · {selected.material}</Text></View></View><Text style={styles.groupLabel}>TRANSFORMAÇÃO</Text><View style={styles.fieldGrid}>{([['Largura', 'w'], ['Profundidade', 'h'], ['Elevação', 'z'], ['Rotação', 'rotation'], ['Posição X', 'x'], ['Posição Y', 'y']] as [string, keyof RoomItem][]).map(([label, key]) => <View key={String(key)} style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput keyboardType="decimal-pad" value={String(Number(selected[key]).toFixed(2))} onChangeText={(value) => onUpdate({ [key]: Number(value.replace(',', '.')) } as Partial<RoomItem>)} style={styles.fieldInput} /></View>)}</View><Text style={styles.groupLabel}>ATMOSFERA</Text><View style={styles.lightingRow}>{([['day', 'Dia'], ['golden', 'Dourada'], ['night', 'Noite'], ['studio', 'Estúdio']] as [Lighting, string][]).map(([key, label]) => <Button key={key} label={label} active={state.lighting === key} onPress={() => onLighting(key)} small />)}</View><View style={styles.actionRow}><Button label="Duplicar" onPress={onDuplicate} /><Button label="Excluir" onPress={onDelete} /></View></ScrollView> : <View style={styles.emptyState}><Text style={styles.emptyIcon}>⌁</Text><Text style={styles.cardTitle}>Selecione um elemento</Text><Text style={styles.cardDetail}>Toque em um objeto na planta ou na perspectiva para editar.</Text></View>}</View></View></Modal>;
}

function CopilotModal({ visible, state, onRun, onClose }: { visible: boolean; state: ProjectState; onRun: (text: string) => string; onClose: () => void }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([{ role: "ai", text: "Olá. Estou olhando a sua suíte. Posso mudar materiais, inserir peças e testar atmosferas." }]);
  const submit = () => { if (!input.trim()) return; const textValue = input.trim(); setMessages((current) => [...current, { role: "user", text: textValue }, { role: "ai", text: onRun(textValue) }]); setInput(""); };
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalBackdrop}><View style={styles.bottomSheet}><View style={styles.sheetHandle} /><View style={styles.sheetHeader}><View><Text style={styles.kicker}>ARQUITETO COPILOTO</Text><Text style={styles.sheetTitle}>Decida mais rápido</Text></View><Button label="Fechar" onPress={onClose} small /></View><View style={styles.aiContext}><Text style={styles.liveDot}>●</Text><Text style={styles.micro}>CONTEXTO: {state.roomName} · {state.items.length} ELEMENTOS</Text></View><ScrollView style={styles.messageList}>{messages.map((message, index) => <View key={index} style={[styles.message, message.role === "user" && styles.messageUser]}><Text style={styles.messageRole}>{message.role === "ai" ? "✦" : "Você"}</Text><Text style={styles.messageText}>{message.text}</Text></View>)}</ScrollView><ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionScroll}>{["Cinza + carvalho", "Adicionar mesa", "Luz quente", "Industrial", "Luxo quente"].map((suggestion) => <Pressable key={suggestion} style={styles.suggestion} onPress={() => setInput(suggestion)}><Text style={styles.suggestionText}>{suggestion}</Text></Pressable>)}</ScrollView><View style={styles.inputRow}><TextInput value={input} onChangeText={setInput} placeholder="Descreva uma alteração..." placeholderTextColor={muted} multiline style={styles.chatInput} /><Pressable onPress={submit} style={styles.send}><Text style={styles.sendText}>↑</Text></Pressable></View></View></View></Modal>;
}

export default function App() {
  const { width: screenWidth } = useWindowDimensions();
  const [state, setState] = useState<ProjectState>(makeState());
  const [view, setView] = useState<ViewMode>("split");
  const [history, setHistory] = useState<ProjectState[]>([]);
  const [future, setFuture] = useState<ProjectState[]>([]);
  const [catalogVisible, setCatalogVisible] = useState(false);
  const [inspectorVisible, setInspectorVisible] = useState(false);
  const [copilotVisible, setCopilotVisible] = useState(false);
  const [catalogTab, setCatalogTab] = useState<CatalogTab>("furniture");
  const [saved, setSaved] = useState(true);
  const selected = state.items.find((item) => item.id === state.selectedId);
  const data = useMemo(() => metrics(state), [state]);

  useEffect(() => { AsyncStorage.getItem(STORAGE_KEY).then((raw) => { if (raw) setState(JSON.parse(raw)); }).catch(() => undefined); }, []);
  const commit = (next: ProjectState) => { setHistory((current) => [...current, state].slice(-40)); setFuture([]); setState(next); setSaved(false); };
  const addItem = (type: ItemType) => { const meta = ITEM_META[type]; const item: RoomItem = { id: `${type}-${Date.now()}`, type, name: meta.label, x: Math.min(state.width - meta.size[0], 2.7), y: Math.min(state.depth - meta.size[1], 2.7), w: meta.size[0], h: meta.size[1], z: type === "desk" ? .74 : type === "lamp" ? 1.35 : .2, rotation: 0, color: meta.color, material: meta.material }; commit({ ...state, items: [...state.items, item], selectedId: item.id }); setCatalogVisible(false); setInspectorVisible(true); };
  const updateSelected = (patch: Partial<RoomItem>) => { if (!selected || selected.locked) return; commit({ ...state, items: state.items.map((item) => item.id === selected.id ? { ...item, ...patch } : item) }); };
  const duplicate = () => { if (!selected) return; const copy = { ...selected, id: `${selected.type}-${Date.now()}`, name: `${selected.name} cópia`, x: Math.min(state.width - selected.w, selected.x + .25), y: Math.min(state.depth - selected.h, selected.y + .25) }; commit({ ...state, items: [...state.items, copy], selectedId: copy.id }); };
  const remove = () => { if (!selected) return; commit({ ...state, items: state.items.filter((item) => item.id !== selected.id), selectedId: null }); setInspectorVisible(false); };
  const undo = () => { const previous = history[history.length - 1]; if (!previous) return; setFuture((current) => [state, ...current]); setHistory((current) => current.slice(0, -1)); setState(previous); };
  const redo = () => { const next = future[0]; if (!next) return; setHistory((current) => [...current, state]); setFuture((current) => current.slice(1)); setState(next); };
  const save = () => { const apiBase = process.env.EXPO_PUBLIC_API_BASE_URL; const cloudSave = apiBase ? fetch(`${apiBase}/api/projects/${state.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectName: state.projectName, state }) }).catch(() => undefined) : Promise.resolve(); Promise.all([AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)), cloudSave]).then(() => { setSaved(true); Alert.alert("Projeto salvo", apiBase ? "A versão foi salva no dispositivo e sincronizada com o estúdio." : "A versão local está pronta para continuar no ARCHIX."); }).catch(() => Alert.alert("Salvo no estado atual", "Não foi possível acessar o armazenamento local.")); };
  const runCopilot = (text: string) => { const command = commandToPatch(text); let next = { ...state, ...command.patch }; if (command.add) { const meta = ITEM_META[command.add]; const item: RoomItem = { id: `${command.add}-${Date.now()}`, type: command.add, name: meta.label, x: 3.05, y: 2.8, w: meta.size[0], h: meta.size[1], z: .74, rotation: 0, color: meta.color, material: meta.material }; next = { ...next, items: [...state.items, item], selectedId: item.id }; } commit(next); return command.reply; };
  const switchPreset = (index: number) => { commit(makeState(PRESETS[index] ?? PRESETS[0])); setCatalogVisible(false); };
  return <SafeAreaView style={styles.safe}><StatusBar style="light" /><Header state={state} view={view} setView={setView} undo={undo} redo={redo} canUndo={history.length > 0} canRedo={future.length > 0} onSave={save} onMenu={() => Alert.alert("ARCHIX STUDIO", "Versões, compartilhamento e orçamento ficam disponíveis no menu do projeto.")} /><ScrollView style={styles.content} contentContainerStyle={styles.contentBottom}><View style={styles.projectStrip}><View><Text style={styles.kicker}>PROJETO ATIVO</Text><Text style={styles.projectTitle}>{state.projectName}</Text><Text style={styles.projectSubtitle}>{state.roomName} · atualizado agora</Text></View><View style={styles.statusChip}><Text style={styles.liveDot}>●</Text><Text style={styles.statusText}>{saved ? "SALVO" : "ALTERADO"}</Text></View></View><RoomCanvas state={state} view={view} onSelect={(id) => { setState((current) => ({ ...current, selectedId: id })); setInspectorVisible(true); }} /><Metrics state={state} /><View style={[styles.featureRow, screenWidth < 380 && styles.featureRowCompact]}><Pressable onPress={() => { setCatalogTab("furniture"); setCatalogVisible(true); }} style={styles.featureCard}><Text style={styles.featureIcon}>□</Text><Text style={styles.featureTitle}>Catálogo</Text><Text style={styles.featureDetail}>objetos, pisos e estilos</Text></Pressable><Pressable onPress={() => setInspectorVisible(true)} style={styles.featureCard}><Text style={styles.featureIcon}>⌗</Text><Text style={styles.featureTitle}>Inspetor</Text><Text style={styles.featureDetail}>{selected ? selected.name : "selecione um objeto"}</Text></Pressable><Pressable onPress={() => setCopilotVisible(true)} style={[styles.featureCard, styles.featureCardAccent]}><Text style={styles.featureIcon}>✦</Text><Text style={styles.featureTitle}>Copiloto IA</Text><Text style={styles.featureDetail}>aplicar uma intenção</Text></Pressable></View></ScrollView><View style={styles.bottomNav}><Pressable style={styles.bottomNavItem}><Text style={styles.bottomNavIcon}>⌂</Text><Text style={styles.bottomNavTextActive}>Projeto</Text></Pressable><Pressable style={styles.bottomNavItem} onPress={() => { setCatalogTab("furniture"); setCatalogVisible(true); }}><Text style={styles.bottomNavIcon}>▦</Text><Text style={styles.bottomNavText}>Catálogo</Text></Pressable><Pressable style={styles.bottomNavItem} onPress={() => setCopilotVisible(true)}><Text style={styles.bottomNavIcon}>✦</Text><Text style={styles.bottomNavText}>Copiloto</Text></Pressable><Pressable style={styles.bottomNavItem} onPress={() => Alert.alert("Mais", `Área do piso: ${data.floorArea.toFixed(2)} m²\nMargem de perda: ${state.lossMargin}%`)}><Text style={styles.bottomNavIcon}>•••</Text><Text style={styles.bottomNavText}>Mais</Text></Pressable></View><CatalogModal visible={catalogVisible} tab={catalogTab} setTab={setCatalogTab} onAdd={addItem} onFloor={(name, color) => { commit({ ...state, floor: name, floorColor: color }); setCatalogVisible(false); }} onPreset={switchPreset} onClose={() => setCatalogVisible(false)} /><InspectorModal visible={inspectorVisible} state={state} selected={selected} onUpdate={updateSelected} onLighting={(lighting) => commit({ ...state, lighting })} onDuplicate={duplicate} onDelete={remove} onClose={() => setInspectorVisible(false)} /><CopilotModal visible={copilotVisible} state={state} onRun={runCopilot} onClose={() => setCopilotVisible(false)} /></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: bg },
  header: { paddingHorizontal: 16, paddingTop: 7, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: line, backgroundColor: "#101419" },
  brandRow: { flexDirection: "row", alignItems: "center" },
  brandMark: { width: 30, height: 30, borderWidth: 1, borderColor: copper, alignItems: "center", justifyContent: "center", marginRight: 9 },
  brandMarkText: { color: copper, fontSize: 20, fontWeight: "300" },
  brand: { color: text, fontSize: 16, letterSpacing: 3, fontWeight: "800" },
  kicker: { color: muted, fontSize: 8, letterSpacing: 1.4, fontWeight: "700" },
  headerRoom: { marginLeft: 18, paddingLeft: 13, borderLeftWidth: 1, borderLeftColor: line },
  headerProject: { color: "#d9e0e5", fontSize: 11, fontWeight: "600" },
  headerRoomText: { color: muted, marginTop: 3, fontSize: 9 },
  headerActions: { flexDirection: "row", gap: 5, marginTop: 12 },
  button: { minHeight: 32, paddingHorizontal: 11, alignItems: "center", justifyContent: "center", borderRadius: 5, borderWidth: 1, borderColor: line, backgroundColor: panel2 },
  buttonSmall: { minWidth: 34, paddingHorizontal: 8 },
  buttonActive: { backgroundColor: copper, borderColor: copper },
  buttonText: { color: "#afbbc4", fontSize: 10, fontWeight: "600" },
  buttonTextActive: { color: "#20150f" },
  pressed: { opacity: .7 },
  viewTabs: { flexDirection: "row", marginTop: 10, padding: 3, borderRadius: 5, backgroundColor: "#12171c", borderWidth: 1, borderColor: line },
  viewTab: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 3 },
  viewTabActive: { backgroundColor: panel2 },
  viewTabText: { color: muted, fontSize: 10 },
  viewTabTextActive: { color: text, fontWeight: "700" },
  content: { flex: 1 },
  contentBottom: { padding: 14, paddingBottom: 26 },
  projectStrip: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 },
  projectTitle: { color: text, fontSize: 19, fontWeight: "700", marginTop: 4 },
  projectSubtitle: { color: muted, fontSize: 10, marginTop: 3 },
  statusChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 6, borderWidth: 1, borderColor: line, borderRadius: 4 },
  statusText: { color: "#8db799", fontSize: 8, letterSpacing: 1, fontWeight: "700" },
  liveDot: { color: "#82bd94", fontSize: 10, marginRight: 4 },
  canvasSection: { minHeight: 380, borderRadius: 7, borderWidth: 1, borderColor: line, backgroundColor: panel, overflow: "hidden" },
  canvasHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 12, borderBottomWidth: 1, borderBottomColor: line },
  canvasTitle: { color: text, fontSize: 12, fontWeight: "600", marginTop: 3 },
  paneTag: { color: muted, fontSize: 8, letterSpacing: 1, borderWidth: 1, borderColor: line, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 3 },
  planCanvas: { flex: 1, minHeight: 300, alignItems: "center", justifyContent: "center", backgroundColor: "#13191f", padding: 24 },
  planCompact: { minHeight: 150, padding: 10 },
  planRoom: { width: "78%", height: "88%", position: "relative", borderWidth: 4, shadowColor: "#000", shadowOpacity: .35, shadowRadius: 16, elevation: 8 },
  planWall: { position: "absolute" }, planWallTop: { left: 0, right: 0, top: -4, height: 4 }, planWallLeft: { left: -4, top: 0, bottom: 0, width: 4 }, planWallRight: { right: -4, top: 0, bottom: 0, width: 4 }, planWallBottom: { left: 0, right: 0, bottom: -4, height: 4 },
  planObject: { position: "absolute", alignItems: "center", justifyContent: "center", borderRadius: 3, borderWidth: 1, borderColor: "rgba(255,255,255,.38)" },
  planObjectSelected: { borderColor: blue, borderWidth: 2, shadowColor: blue, shadowOpacity: .65, shadowRadius: 4 },
  objectGlyph: { color: "rgba(22,25,29,.72)", fontSize: 7, fontWeight: "800" },
  planCompass: { position: "absolute", right: 9, bottom: 8, gap: 3 },
  cota: { color: muted, fontSize: 8, textAlign: "right" },
  sceneCanvas: { flex: 1, minHeight: 300, overflow: "hidden", backgroundColor: "#171c22", position: "relative" },
  sceneNight: { backgroundColor: "#0f1420" }, sceneStudio: { backgroundColor: "#1a1b1c" },
  sceneBackWall: { position: "absolute", left: "14%", right: "8%", top: "15%", bottom: "31%", transform: [{ skewY: "-3deg" }] },
  sceneWindow: { position: "absolute", left: "43%", top: "17%", width: "29%", height: "35%", backgroundColor: "rgba(130,180,201,.4)", borderWidth: 4, borderColor: "rgba(240,244,245,.35)" },
  sceneFloor: { position: "absolute", left: "9%", right: "4%", bottom: "3%", height: "45%", transform: [{ skewX: "-23deg" }, { rotateX: "55deg" }], opacity: .9 },
  sceneObject: { position: "absolute", alignItems: "center", justifyContent: "center", borderRadius: 4, borderWidth: 1, borderColor: "rgba(255,255,255,.45)", shadowColor: "#000", shadowOpacity: .45, shadowRadius: 8, elevation: 6 },
  sceneObjectSelected: { borderColor: blue, borderWidth: 2 }, sceneGlyph: { color: "rgba(25,29,32,.7)", fontSize: 7, fontWeight: "800" },
  sceneCaption: { position: "absolute", left: 10, right: 10, bottom: 9, flexDirection: "row", justifyContent: "space-between" },
  micro: { color: muted, fontSize: 8, letterSpacing: .8 },
  splitCanvas: { flexDirection: "row", flex: 1, minHeight: 300, gap: 2 }, splitCanvasNarrow: { flexDirection: "column" }, splitPane: { flex: 1, minHeight: 150 },
  canvasFooter: { height: 27, borderTopWidth: 1, borderTopColor: line, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 10 },
  metrics: { flexDirection: "row", marginTop: 12, borderWidth: 1, borderColor: line, borderRadius: 6, overflow: "hidden" },
  metric: { flex: 1, padding: 9, backgroundColor: panel, borderRightWidth: 1, borderRightColor: line }, metricValue: { color: text, fontSize: 13, fontWeight: "700" }, metricLabel: { color: muted, fontSize: 8, marginTop: 4 },
  featureRow: { flexDirection: "row", gap: 7, marginTop: 12 }, featureRowCompact: { flexDirection: "column" }, featureCard: { flex: 1, minHeight: 83, padding: 10, borderRadius: 6, borderWidth: 1, borderColor: line, backgroundColor: panel }, featureCardAccent: { borderColor: "#745443", backgroundColor: "#231b17" }, featureIcon: { color: copper, fontSize: 18, marginBottom: 7 }, featureTitle: { color: text, fontSize: 10, fontWeight: "700" }, featureDetail: { color: muted, fontSize: 8, marginTop: 4 },
  bottomNav: { height: 64, flexDirection: "row", borderTopWidth: 1, borderTopColor: line, backgroundColor: "#13181d", paddingBottom: 5 }, bottomNavItem: { flex: 1, alignItems: "center", justifyContent: "center" }, bottomNavIcon: { color: muted, fontSize: 18, marginBottom: 3 }, bottomNavText: { color: muted, fontSize: 9 }, bottomNavTextActive: { color: copper, fontSize: 9, fontWeight: "700" },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,.62)" }, bottomSheet: { maxHeight: "89%", minHeight: "51%", padding: 15, paddingBottom: 22, backgroundColor: "#151b21", borderTopLeftRadius: 18, borderTopRightRadius: 18, borderWidth: 1, borderColor: "#36424d" }, sheetHandle: { alignSelf: "center", width: 38, height: 4, borderRadius: 4, backgroundColor: "#53606b", marginBottom: 12 }, sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }, sheetTitle: { color: text, fontSize: 18, fontWeight: "700", marginTop: 4 }, categoryScroll: { flexGrow: 0, marginBottom: 13 }, categoryChip: { paddingHorizontal: 12, paddingVertical: 8, marginRight: 6, borderRadius: 15, borderWidth: 1, borderColor: line, backgroundColor: panel }, categoryChipActive: { borderColor: copper, backgroundColor: "#2a211c" }, categoryText: { color: muted, fontSize: 9 }, categoryTextActive: { color: "#efbd96", fontWeight: "700" }, catalogGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingBottom: 18 }, catalogCard: { width: "31.5%", minHeight: 105, padding: 8, borderRadius: 6, borderWidth: 1, borderColor: line, backgroundColor: panel }, catalogCardCompact: { width: "48%" }, catalogSwatch: { height: 45, borderRadius: 4, borderWidth: 1, borderColor: "rgba(255,255,255,.13)", alignItems: "center", justifyContent: "center", marginBottom: 7 }, catalogGlyph: { color: "rgba(20,24,28,.75)", fontSize: 8, fontWeight: "800" }, cardTitle: { color: text, fontSize: 10, fontWeight: "700" }, cardDetail: { color: muted, fontSize: 8, marginTop: 3 }, addMark: { position: "absolute", right: 8, bottom: 6, color: copper, fontSize: 15 },
  selectedRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 18, padding: 9, borderRadius: 6, borderWidth: 1, borderColor: line, backgroundColor: panel }, selectedSwatch: { width: 39, height: 39, alignItems: "center", justifyContent: "center", borderRadius: 4 }, groupLabel: { color: muted, fontSize: 9, letterSpacing: 1.2, fontWeight: "700", marginBottom: 9 }, fieldGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 19 }, field: { width: "31.5%" }, fieldLabel: { color: muted, fontSize: 8, marginBottom: 4 }, fieldInput: { height: 35, paddingHorizontal: 8, color: text, borderRadius: 4, borderWidth: 1, borderColor: line, backgroundColor: bg, fontSize: 11 }, lightingRow: { flexDirection: "row", gap: 5, marginBottom: 20 }, actionRow: { flexDirection: "row", gap: 8, paddingTop: 16, borderTopWidth: 1, borderTopColor: line }, emptyState: { alignItems: "center", justifyContent: "center", padding: 32 }, emptyIcon: { color: muted, fontSize: 35, marginBottom: 10 }, aiContext: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: line }, messageList: { minHeight: 180, maxHeight: 350, paddingVertical: 12 }, message: { flexDirection: "row", gap: 7, padding: 10, marginBottom: 8, borderRadius: 7, backgroundColor: panel, borderWidth: 1, borderColor: line }, messageUser: { backgroundColor: "#192535", borderColor: "#3f5d84" }, messageRole: { color: copper, fontSize: 11, fontWeight: "800" }, messageText: { flex: 1, color: "#d2d9df", fontSize: 10, lineHeight: 15 }, suggestionScroll: { flexGrow: 0, marginBottom: 8 }, suggestion: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 5, borderWidth: 1, borderColor: line, backgroundColor: panel, marginRight: 5 }, suggestionText: { color: "#adbed0", fontSize: 9 }, inputRow: { flexDirection: "row", alignItems: "flex-end", gap: 7, padding: 7, borderRadius: 6, borderWidth: 1, borderColor: "#3b4b59", backgroundColor: bg }, chatInput: { flex: 1, minHeight: 34, maxHeight: 70, color: text, fontSize: 11, padding: 0 }, send: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 5, backgroundColor: copper }, sendText: { color: "#20140e", fontSize: 20, fontWeight: "700" },
});
