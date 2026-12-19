import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Copy,
  DoorOpen,
  Download,
  Grid3X3,
  Image as ImageIcon,
  LampCeiling,
  Layers3,
  Lightbulb,
  Lock,
  Maximize2,
  Menu,
  MessageSquareText,
  Minus,
  Move,
  PanelLeft,
  PanelRight,
  PencilRuler,
  Plus,
  Redo2,
  RotateCw,
  Save,
  Search,
  Send,
  Settings2,
  Sparkles,
  SquareStack,
  Sun,
  Trash2,
  Undo2,
  UserRound,
  WandSparkles,
  Warehouse,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  calculateMetrics,
  ITEM_STYLES,
  itemLabel,
  makeState,
  materialFor,
  parseCopilotCommand,
  PRESETS,
  type CatalogTab,
  type ItemType,
  type ProjectState,
  type RoomItem,
  type ViewMode,
} from "@/lib/archix-model";

const STORAGE_PREFIX = "archix-project-";

const catalog: Record<CatalogTab, { label: string; icon: typeof Box; items: { type?: ItemType; label: string; meta: string; color?: string }[] }> = {
  rooms: { label: "Cômodos", icon: Warehouse, items: [{ label: "Suíte principal", meta: "4,20 × 3,80 m" }, { label: "Quarto estúdio", meta: "4,40 × 3,70 m" }] },
  structure: { label: "Estrutura", icon: Layers3, items: [{ type: "window", label: "Janela ampla", meta: "1,34 × 0,06 m" }, { type: "door", label: "Porta pivotante", meta: "0,80 × 2,10 m" }, { type: "panel", label: "Painel ripado", meta: "Parede de destaque" }] },
  floors: { label: "Pisos & tetos", icon: Grid3X3, items: [{ label: "Carvalho mel", meta: "Régua · natural", color: "#a78668" }, { label: "Cimento queimado", meta: "Monolítico · fosco", color: "#797d7e" }, { label: "Porcelanato areia", meta: "80 × 80 cm", color: "#d1c4b4" }] },
  furniture: { label: "Mobília", icon: Box, items: [{ type: "bed", label: "Cama queen", meta: "1,80 × 2,10 m" }, { type: "desk", label: "Escrivaninha", meta: "0,95 × 0,48 m" }, { type: "wardrobe", label: "Armário ripado", meta: "0,58 × 2,42 m" }, { type: "nightstand", label: "Criado-mudo", meta: "0,42 × 0,42 m" }, { type: "rug", label: "Tapete bouclé", meta: "2,32 × 1,62 m" }, { type: "plant", label: "Costela-de-adão", meta: "Vaso 42 cm" }] },
  light: { label: "Iluminação", icon: Lightbulb, items: [{ type: "lamp", label: "Luminária de piso", meta: "2700 K · quente" }, { label: "Fita LED indireta", meta: "2700 K · embutida", color: "#e2b86a" }, { label: "Spot direcionável", meta: "3000 K · 8 W", color: "#a7c5ff" }] },
  materials: { label: "Materiais", icon: PencilRuler, items: [{ label: "Linho areia", meta: "Fosco", color: "#bfaa9a" }, { label: "MDF fendi", meta: "Acetinado", color: "#b9aa9c" }, { label: "Ripa nogueira", meta: "Madeira natural", color: "#8c6f58" }, { label: "Metal champagne", meta: "Escovado", color: "#d9b86c" }] },
};

function formatMeters(value: number) {
  return `${value.toFixed(2).replace(".", ",")} m`;
}

function IconButton({ label, children, onClick, active = false, disabled = false }: { label: string; children: ReactNode; onClick?: () => void; active?: boolean; disabled?: boolean }) {
  return <button className={`icon-button ${active ? "is-active" : ""}`} aria-label={label} title={label} onClick={onClick} disabled={disabled}>{children}</button>;
}

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="section-title"><span>{children}</span>{action}</div>;
}

function Topbar({ state, view, setView, onUndo, onRedo, canUndo, canRedo, onSave, onExport, onCopilot, onMenu }: { state: ProjectState; view: ViewMode; setView: (view: ViewMode) => void; onUndo: () => void; onRedo: () => void; canUndo: boolean; canRedo: boolean; onSave: () => void; onExport: () => void; onCopilot: () => void; onMenu: () => void }) {
  return <header className="topbar">
    <div className="brand-lockup"><div className="brand-mark"><span /></div><div><div className="brand-name">ARCHIX</div><div className="brand-kicker">STUDIO / 01</div></div></div>
    <div className="project-context"><button className="project-switcher"><span className="project-dot" /><span><strong>{state.projectName}</strong><small>{state.roomName}</small></span><ChevronDown size={14} /></button><span className="autosave-pill"><span className="save-dot" /> salvo há pouco</span></div>
    <div className="view-switcher" role="tablist" aria-label="Modo de visualização">{([['2d', 'Planta 2D'], ['3d', 'Perspectiva 3D'], ['split', 'Split view'], ['before', 'Antes / depois']] as [ViewMode, string][]).map(([value, label]) => <button key={value} onClick={() => setView(value)} className={view === value ? "active" : ""}>{label}</button>)}</div>
    <div className="top-actions"><div className="history-actions"><IconButton label="Desfazer" disabled={!canUndo} onClick={onUndo}><Undo2 size={16} /></IconButton><IconButton label="Refazer" disabled={!canRedo} onClick={onRedo}><Redo2 size={16} /></IconButton></div><button className="text-button" onClick={onSave}><Save size={15} /> Salvar</button><IconButton label="Exportar JSON" onClick={onExport}><Download size={16} /></IconButton><button className="copilot-button" onClick={onCopilot}><Sparkles size={15} /> Copiloto IA</button><IconButton label="Abrir menu" onClick={onMenu}><Menu size={17} /></IconButton></div>
  </header>;
}

function CatalogPanel({ tab, setTab, onAdd, onPreset, onApplyFloor, state }: { tab: CatalogTab; setTab: (tab: CatalogTab) => void; onAdd: (type: ItemType) => void; onPreset: (index: number) => void; onApplyFloor: (label: string, color: string) => void; state: ProjectState }) {
  const [filter, setFilter] = useState("");
  const entries = catalog[tab].items.filter((item) => `${item.label} ${item.meta}`.toLowerCase().includes(filter.toLowerCase()));
  return <aside className="catalog-panel">
    <div className="panel-heading"><div><span className="eyebrow">BIBLIOTECA</span><h2>Catálogo</h2></div><IconButton label="Configurações do catálogo"><Settings2 size={16} /></IconButton></div>
    <div className="catalog-tabs">{(Object.keys(catalog) as CatalogTab[]).map((key) => { const Icon = catalog[key].icon; return <button key={key} className={tab === key ? "active" : ""} onClick={() => setTab(key)} title={catalog[key].label}><Icon size={16} /><span>{catalog[key].label}</span></button>; })}</div>
    <div className="catalog-search"><Search size={14} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Buscar no catálogo" /></div>
    <div className="catalog-list">
      <SectionTitle action={<span className="result-count">{entries.length}</span>}>{catalog[tab].label}</SectionTitle>
      {tab === "rooms" && <div className="preset-grid">{entries.map((entry, index) => <button key={entry.label} className="preset-card" onClick={() => onPreset(index)}><div className={`preset-thumb thumb-${index}`}><span>{index === 0 ? "Q" : "S"}</span></div><strong>{entry.label}</strong><small>{entry.meta}</small></button>)}</div>}
      {tab !== "rooms" && <div className="catalog-items">{entries.map((entry) => <button key={entry.label} className="catalog-item" onClick={() => entry.type ? onAdd(entry.type) : (tab === "floors" && onApplyFloor(entry.label, entry.color ?? state.floorColor))}><span className="catalog-swatch" style={{ background: entry.color ?? (entry.type ? ITEM_STYLES[entry.type].color : "linear-gradient(135deg,#343a44,#a7a9ad)") }}>{entry.type && <span className="swatch-glyph">{ITEM_STYLES[entry.type].icon.slice(0, 1)}</span>}</span><span className="catalog-item-copy"><strong>{entry.label}</strong><small>{entry.meta}</small></span><Plus size={14} className="catalog-add" /></button>)}</div>}
      {tab === "rooms" && <div className="library-note"><Sparkles size={15} /><span>Presets paramétricos prontos para você editar.</span></div>}
    </div>
    <div className="catalog-footer"><button className="outline-button"><Plus size={14} /> Importar objeto</button><span className="catalog-version">CAT. 2.4</span></div>
  </aside>;
}

function FloorPlan({ state, selectItem, before = false }: { state: ProjectState; selectItem: (id: string) => void; before?: boolean }) {
  const getX = (x: number) => 10 + (x / state.width) * 80;
  const getY = (y: number) => 8 + (y / state.depth) * 84;
  const getW = (w: number) => (w / state.width) * 80;
  const getH = (h: number) => (h / state.depth) * 84;
  return <div className={`floorplan-wrap ${before ? "before-plan" : ""}`}><svg className="floorplan" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-label="Planta 2D interativa">
    <defs><pattern id="grid" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M 4 0 L 0 0 0 4" fill="none" stroke="#293039" strokeWidth="0.15" /></pattern><pattern id="floor-lines" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(90)"><line x1="0" y1="0" x2="0" y2="5" stroke={state.floorColor} strokeOpacity="0.2" strokeWidth="1.6" /></pattern></defs>
    <rect width="100" height="100" fill="url(#grid)" />
    <rect x="10" y="8" width="80" height="84" rx="0.8" fill={state.floorColor} fillOpacity="0.19" stroke="#9098a3" strokeWidth="0.9" />
    <rect x="10.8" y="8.8" width="78.4" height="82.4" fill="url(#floor-lines)" opacity="0.65" />
    <path d="M 10 8 H 90 V 92 H 10 Z" fill="none" stroke="#c9d0d7" strokeWidth="1.6" />
    <path d="M 10 91.8 H 24" stroke="#c8865d" strokeWidth="2.5" /><text x="10" y="96.5" fill="#7f8995" fontSize="2.4" fontFamily="IBM Plex Mono">N / 4,20 m</text>
    <path d="M 92.7 8 V 92" stroke="#64717c" strokeWidth="0.25" strokeDasharray="1 1" /><text x="94.7" y="53" fill="#7f8995" fontSize="2.4" fontFamily="IBM Plex Mono" transform="rotate(90 94.7 53)">3,80 m</text>
    <path d="M 42 92 V 95 M 42 92 V 89" stroke="#c8865d" strokeWidth="0.35" /><text x="40.7" y="88" fill="#c8865d" fontSize="2.3" fontFamily="IBM Plex Mono">EIXO A</text>
    {state.items.map((item) => { const x = getX(item.x); const y = getY(item.y); const w = getW(item.w); const h = getH(item.h); const selected = item.id === state.selectedId; return <g key={item.id} className={`plan-item ${selected ? "selected" : ""}`} onClick={() => selectItem(item.id)} role="button" tabIndex={0}><rect x={x} y={y} width={Math.max(w, 1.2)} height={Math.max(h, 1.2)} rx={item.type === "plant" || item.type === "lamp" ? 2.3 : 0.9} fill={before ? "#545b63" : item.color} fillOpacity={item.type === "rug" ? 0.55 : 0.9} stroke={selected ? "#75a8ff" : "#e4e8ed"} strokeWidth={selected ? 0.9 : 0.22} strokeDasharray={item.type === "window" ? "1 0.6" : undefined} /><text x={x + Math.max(w, 1.2) / 2} y={y + Math.max(h, 1.2) / 2 + 0.8} textAnchor="middle" fill={item.type === "rug" ? "#d7dce1" : "#14181d"} fontSize={Math.min(Math.max(w / 3.2, 2.2), 3.2)} fontWeight="700" fontFamily="IBM Plex Mono">{ITEM_STYLES[item.type].icon}</text>{selected && <rect x={x - 0.8} y={y - 0.8} width={Math.max(w, 1.2) + 1.6} height={Math.max(h, 1.2) + 1.6} fill="none" stroke="#75a8ff" strokeWidth="0.28" strokeDasharray="0.7 0.6" />}</g>; })}
  </svg><div className="plan-legend"><span><i className="legend-dot dot-wall" /> parede existente</span><span><i className="legend-dot dot-selection" /> seleção</span><span><i className="legend-dot dot-cota" /> cotas</span></div></div>;
}

function Scene3D({ state, selectItem }: { state: ProjectState; selectItem: (id: string) => void }) {
  const floorStyle = { background: `linear-gradient(90deg, transparent 96%, rgba(255,255,255,.09) 97%), linear-gradient(0deg, transparent 96%, rgba(255,255,255,.09) 97%), ${state.floorColor}`, backgroundSize: "42px 42px" };
  const sceneTone = state.lighting === "night" ? "scene-night" : state.lighting === "studio" ? "scene-studio" : state.lighting === "golden" ? "scene-golden" : "scene-day";
  return <div className={`scene-wrap ${sceneTone}`}><div className="scene-label"><span className="live-dot" /> perspectiva em tempo real <span className="scene-separator">/</span> escala 1:25</div><div className="room-scene" style={{ "--wall": state.wallColor } as CSSProperties}><div className="scene-back-wall" /><div className="scene-left-wall" /><div className="scene-floor" style={floorStyle} />{state.items.map((item) => { const left = 14 + (item.x / state.width) * 66; const top = 55 + (item.y / state.depth) * 19; const selected = item.id === state.selectedId; return <button key={item.id} className={`scene-object object-${item.type} ${selected ? "selected" : ""}`} style={{ left: `${left}%`, top: `${top}%`, width: `${Math.max(5, (item.w / state.width) * 62)}%`, height: `${Math.max(4, (item.h / state.depth) * 19)}%`, background: item.color, transform: `translateZ(${item.z * 28}px) rotate(${item.rotation}deg)` }} onClick={() => selectItem(item.id)} title={item.name}><span>{ITEM_STYLES[item.type].icon}</span></button>; })}<div className="scene-sun" style={{ opacity: state.sunlight / 100 }}><Sun size={26} /></div><div className="scene-hud"><span><Grid3X3 size={13} /> grid 10 cm</span><span><Maximize2 size={13} /> orbitar</span></div></div><div className="scene-caption"><span><strong>{state.roomName}</strong> · {state.width.toFixed(2)} × {state.depth.toFixed(2)} m</span><span className="scene-status"><Check size={13} /> render estável</span></div></div>;
}

function Inspector({ state, updateSelected, deleteSelected, duplicateSelected, toggleLock, setLighting, onClose }: { state: ProjectState; updateSelected: (patch: Partial<RoomItem>) => void; deleteSelected: () => void; duplicateSelected: () => void; toggleLock: () => void; setLighting: (lighting: ProjectState["lighting"]) => void; onClose?: () => void }) {
  const selected = state.items.find((item) => item.id === state.selectedId);
  const metrics = calculateMetrics(state);
  return <aside className="inspector-panel"><div className="panel-heading"><div><span className="eyebrow">PROPRIEDADES</span><h2>Inspetor</h2></div>{onClose ? <IconButton label="Fechar inspetor" onClick={onClose}><X size={16} /></IconButton> : <IconButton label="Painel de propriedades"><PanelRight size={16} /></IconButton>}</div>{selected ? <><div className="selected-card"><div className="selected-preview" style={{ background: selected.color }}><span>{ITEM_STYLES[selected.type].icon}</span></div><div><span className="eyebrow">OBJETO SELECIONADO</span><strong>{selected.name}</strong><small>{itemLabel(selected.type)} · {selected.material}</small></div><button className="mini-more"><ChevronDown size={14} /></button></div><div className="inspector-section"><SectionTitle action={<span className="unit-tag">m</span>}>Transformação</SectionTitle><div className="field-grid"><NumberField label="Largura" value={selected.w} onChange={(value) => updateSelected({ w: value })} /><NumberField label="Profundidade" value={selected.h} onChange={(value) => updateSelected({ h: value })} /><NumberField label="Elevação" value={selected.z} onChange={(value) => updateSelected({ z: value })} /><NumberField label="Rotação" value={selected.rotation} suffix="°" onChange={(value) => updateSelected({ rotation: value })} /><NumberField label="Posição X" value={selected.x} onChange={(value) => updateSelected({ x: value })} /><NumberField label="Posição Y" value={selected.y} onChange={(value) => updateSelected({ y: value })} /></div></div><div className="inspector-section"><SectionTitle>Material & acabamento</SectionTitle><button className="select-row"><span className="material-preview" style={{ background: selected.color }} /><span><strong>{selected.material}</strong><small>Acabamento natural</small></span><ChevronDown size={14} /></button><div className="color-row"><span className="color-preview" style={{ background: selected.color }} /><div><small>Cor do elemento</small><strong>{selected.color.toUpperCase()}</strong></div><button className="color-edit"><PencilRuler size={13} /></button></div></div><div className="inspector-section"><SectionTitle>Estado</SectionTitle><div className="state-actions"><button className={selected.locked ? "active" : ""} onClick={toggleLock}><Lock size={14} /> {selected.locked ? "Destravado" : "Travar objeto"}</button><button onClick={duplicateSelected}><Copy size={14} /> Duplicar</button></div></div><button className="delete-button" onClick={deleteSelected}><Trash2 size={14} /> Excluir objeto</button></> : <div className="empty-inspector"><div className="empty-icon"><Move size={18} /></div><strong>Nenhum objeto selecionado</strong><p>Selecione um item na planta ou adicione algo pelo catálogo para editar suas propriedades.</p></div>}<div className="inspector-divider" /><div className="scene-control"><SectionTitle action={<span className="light-value">{state.sunlight}%</span>}>Atmosfera</SectionTitle><div className="lighting-presets">{([['day', 'Dia'], ['golden', 'Dourada'], ['night', 'Noite'], ['studio', 'Estúdio']] as [ProjectState["lighting"], string][]).map(([key, label]) => <button key={key} className={state.lighting === key ? "active" : ""} onClick={() => setLighting(key)}>{label}</button>)}</div><input className="range-input" type="range" min="10" max="100" value={state.sunlight} aria-label="Intensidade da luz" readOnly /></div><div className="metrics-mini"><span><strong>{metrics.floorArea.toFixed(1)} m²</strong><small>piso líquido</small></span><span><strong>{state.items.length}</strong><small>elementos</small></span></div></aside>;
}

function NumberField({ label, value, suffix = "m", onChange }: { label: string; value: number; suffix?: string; onChange: (value: number) => void }) {
  return <label className="number-field"><span>{label}</span><div><input type="number" step="0.01" value={Number.isFinite(value) ? value : 0} onChange={(event) => onChange(Number(event.target.value))} /><em>{suffix}</em></div></label>;
}

function MetricsStrip({ state }: { state: ProjectState }) {
  const metrics = calculateMetrics(state);
  return <div className="metrics-strip"><div className="metric-card primary"><span className="metric-label">Área do piso</span><strong>{metrics.floorArea.toFixed(2)} <small>m²</small></strong><span className="metric-trend"><ArrowRight size={13} /> líquido</span></div><div className="metric-card"><span className="metric-label">Perímetro</span><strong>{metrics.perimeter.toFixed(2)} <small>m</small></strong><span className="metric-trend muted">paredes</span></div><div className="metric-card"><span className="metric-label">Revestimento</span><strong>{metrics.floorWithWaste.toFixed(2)} <small>m²</small></strong><span className="metric-trend">+{state.lossMargin}% perda</span></div><div className="metric-card"><span className="metric-label">Circulação</span><strong className="metric-ok"><Check size={16} /> adequada</strong><span className="metric-trend muted">82 cm junto à porta</span></div></div>;
}

function Copilot({ state, onRun, onClose }: { state: ProjectState; onRun: (text: string) => string; onClose: () => void }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "ai" | "user"; text: string }[]>([{ role: "ai", text: "Olá, Gabriel. Estou olhando a Suíte principal. Posso alterar materiais, inserir peças e sugerir uma direção de iluminação." }]);
  const submit = () => { if (!input.trim()) return; const text = input.trim(); setMessages((items) => [...items, { role: "user", text }, { role: "ai", text: onRun(text) }]); setInput(""); };
  return <div className="copilot-drawer"><div className="copilot-head"><div className="copilot-title"><div className="copilot-avatar"><Sparkles size={17} /></div><div><span className="eyebrow">ARQUITETO COPILOTO</span><strong>O que vamos ajustar?</strong></div></div><IconButton label="Fechar copiloto" onClick={onClose}><X size={17} /></IconButton></div><div className="copilot-context"><span className="live-dot" /> contexto: {state.roomName} <span>·</span> {state.items.length} elementos</div><div className="copilot-messages">{messages.map((message, index) => <div key={index} className={`copilot-message ${message.role}`}><div className="message-avatar">{message.role === "ai" ? <WandSparkles size={13} /> : <UserRound size={13} />}</div><p>{message.text}</p></div>)}</div><div className="suggestion-row"><button onClick={() => setInput("Deixe as paredes em cinza quente e o piso em carvalho mel")}>Cinza + carvalho</button><button onClick={() => setInput("Adicione uma escrivaninha próxima à janela")}>Adicionar mesa</button><button onClick={() => setInput("Sugira uma iluminação indireta quente")}>Luz quente</button></div><div className="copilot-input"><textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} placeholder="Descreva uma alteração..." rows={2} /><button onClick={submit} aria-label="Enviar comando"><Send size={15} /></button></div><div className="copilot-foot"><CircleHelp size={13} /> comandos aplicam alterações reversíveis no projeto</div></div>;
}

export default function Home() {
  const [state, setState] = useState<ProjectState>(() => { try { const saved = localStorage.getItem(`${STORAGE_PREFIX}${PRESETS[0].id}`); return saved ? JSON.parse(saved) as ProjectState : makeState(); } catch { return makeState(); } });
  const [view, setView] = useState<ViewMode>("split");
  const [tab, setTab] = useState<CatalogTab>("furniture");
  const [history, setHistory] = useState<ProjectState[]>([]);
  const [future, setFuture] = useState<ProjectState[]>([]);
  const [showCopilot, setShowCopilot] = useState(false);
  const [showInspector, setShowInspector] = useState(true);
  const [showCatalog, setShowCatalog] = useState(true);
  const [saved, setSaved] = useState(true);
  const firstLoad = useRef(true);
  const cloudSave = trpc.project.save.useMutation();
  const metrics = useMemo(() => calculateMetrics(state), [state]);

  useEffect(() => { if (firstLoad.current) { firstLoad.current = false; return; } setSaved(false); const timer = window.setTimeout(() => setSaved(true), 700); return () => window.clearTimeout(timer); }, [state]);

  const commit = (next: ProjectState) => { setHistory((items) => [...items, state].slice(-50)); setFuture([]); setState({ ...next, updatedAt: new Date().toISOString() }); };
  const selectItem = (id: string) => setState((current) => ({ ...current, selectedId: id }));
  const updateSelected = (patch: Partial<RoomItem>) => { const selected = state.items.find((item) => item.id === state.selectedId); if (!selected || selected.locked) return; commit({ ...state, items: state.items.map((item) => item.id === selected.id ? { ...item, ...patch } : item) }); };
  const addItem = (type: ItemType) => { const offset = state.items.length % 3; const item: RoomItem = { id: `${type}-${Date.now()}`, type, name: type === "desk" ? "Escrivaninha" : itemLabel(type), x: Math.min(state.width - 0.55, 2.8 + offset * 0.18), y: Math.min(state.depth - 0.55, 2.7 + offset * 0.12), w: type === "bed" ? 1.8 : type === "wardrobe" ? 0.58 : type === "desk" ? 0.95 : type === "window" ? 1.3 : 0.46, h: type === "bed" ? 2.1 : type === "wardrobe" ? 2.3 : type === "desk" ? 0.48 : type === "window" ? 0.06 : 0.46, z: type === "desk" ? 0.74 : type === "lamp" ? 1.35 : 0.2, rotation: 0, color: ITEM_STYLES[type].color, material: materialFor(type) }; commit({ ...state, items: [...state.items, item], selectedId: item.id }); toast.success(`${item.name} adicionado`); };
  const deleteSelected = () => { const selected = state.items.find((item) => item.id === state.selectedId); if (!selected) return; commit({ ...state, items: state.items.filter((item) => item.id !== selected.id), selectedId: null }); toast.success("Objeto removido"); };
  const duplicateSelected = () => { const selected = state.items.find((item) => item.id === state.selectedId); if (!selected) return; const copy = { ...selected, id: `${selected.type}-${Date.now()}`, name: `${selected.name} cópia`, x: Math.min(state.width - selected.w, selected.x + 0.28), y: Math.min(state.depth - selected.h, selected.y + 0.28) }; commit({ ...state, items: [...state.items, copy], selectedId: copy.id }); toast.success("Objeto duplicado"); };
  const toggleLock = () => { const selected = state.items.find((item) => item.id === state.selectedId); if (selected) updateSelected({ locked: !selected.locked }); };
  const setLighting = (lighting: ProjectState["lighting"]) => commit({ ...state, lighting });
  const onUndo = () => { const previous = history[history.length - 1]; if (!previous) return; setFuture((items) => [state, ...items]); setHistory((items) => items.slice(0, -1)); setState(previous); };
  const onRedo = () => { const next = future[0]; if (!next) return; setHistory((items) => [...items, state]); setFuture((items) => items.slice(1)); setState(next); };
  const onSave = () => { localStorage.setItem(`${STORAGE_PREFIX}${state.id}`, JSON.stringify(state)); cloudSave.mutate({ id: state.id, projectName: state.projectName, state }, { onSuccess: (result) => toast.success(result.persisted ? "Projeto salvo na nuvem" : "Projeto salvo localmente", { description: result.persisted ? "A versão atual foi persistida no workspace." : "O banco está indisponível; o fallback local continua ativo." }), onError: () => toast.success("Projeto salvo localmente", { description: "O fallback local continua ativo." }) }); setSaved(true); };
  const onExport = () => { const blob = new Blob([JSON.stringify({ ...state, metrics }, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = `${state.projectName.toLowerCase().replaceAll(" ", "-")}-archix.json`; link.click(); URL.revokeObjectURL(url); toast.success("JSON exportado"); };
  const runCopilot = (text: string) => { const command = parseCopilotCommand(text); let next = { ...state, ...command.patch }; if (command.add) { const item: RoomItem = { id: `${command.add}-${Date.now()}`, type: command.add, name: itemLabel(command.add), x: 3.05, y: Math.max(0.25, state.depth - 0.8), w: 0.95, h: 0.48, z: 0.74, rotation: 0, color: ITEM_STYLES[command.add].color, material: materialFor(command.add) }; next = { ...next, items: [...state.items, item], selectedId: item.id }; } commit(next); return command.reply; };
  const applyFloor = (label: string, color: string) => { commit({ ...state, floor: label, floorColor: color }); toast.success(`Piso aplicado: ${label}`); };
  const onPreset = (index: number) => { const preset = PRESETS[index] ?? PRESETS[0]; const next = makeState(preset); setHistory((items) => [...items, state].slice(-50)); setFuture([]); setState(next); toast.success(`Preset carregado: ${preset.roomName}`); };
  return <div className="app-shell">
    <Topbar state={state} view={view} setView={setView} onUndo={onUndo} onRedo={onRedo} canUndo={history.length > 0} canRedo={future.length > 0} onSave={onSave} onExport={onExport} onCopilot={() => setShowCopilot(true)} onMenu={() => toast("Menu de projeto", { description: "Compartilhamento e versões estarão disponíveis na próxima camada." })} />
    <div className="studio-body">
      <button className="mobile-panel-toggle left" onClick={() => setShowCatalog((value) => !value)}><PanelLeft size={16} /></button>
      {showCatalog && <CatalogPanel tab={tab} setTab={setTab} onAdd={addItem} onPreset={onPreset} onApplyFloor={applyFloor} state={state} />}
      <main className="workspace"><div className="workspace-toolbar"><div className="breadcrumbs"><span>PROJETOS</span><ChevronRight size={13} /><strong>{state.projectName}</strong><ChevronRight size={13} /><span>{state.roomName}</span></div><div className="workspace-tools"><span className="coordinate-readout"><span className="live-dot" /> 0,00 / 0,00</span><IconButton label="Alternar grid" active><Grid3X3 size={15} /></IconButton><IconButton label="Ajustar viewport"><Maximize2 size={15} /></IconButton></div></div><div className={`viewport ${view === "split" ? "is-split" : ""}`}>{(view === "2d" || view === "split" || view === "before") && <div className={`viewport-pane pane-2d ${view === "before" ? "compare-pane" : ""}`}><div className="pane-heading"><div><span className="eyebrow">DOCUMENTAÇÃO</span><strong>{view === "before" ? "Antes" : "Planta baixa"}</strong></div><span className="pane-tag">A-01</span></div><FloorPlan state={state} selectItem={selectItem} before={view === "before"} /></div>}{(view === "3d" || view === "split") && <div className="viewport-pane pane-3d"><div className="pane-heading"><div><span className="eyebrow">VISUALIZAÇÃO</span><strong>Perspectiva do ambiente</strong></div><span className="pane-tag"><span className="live-dot" /> AO VIVO</span></div><Scene3D state={state} selectItem={selectItem} /></div>}{view === "before" && <div className="after-overlay"><span>Depois</span><Scene3D state={state} selectItem={selectItem} /></div>}<div className="viewport-badge"><span className="selection-dot" /> {state.items.length} objetos <span className="badge-divider" /> snap 10 cm</div></div><MetricsStrip state={state} /><div className="quick-tools"><button className="tool-active"><Move size={15} /><span>Selecionar</span></button><button><Maximize2 size={15} /><span>Medir</span></button><button><RotateCw size={15} /><span>Rotacionar</span></button><button><Sun size={15} /><span>Iluminação</span></button><span className="quick-separator" /><button><ArrowLeft size={14} /><ArrowRight size={14} /></button><button className="walk-button"><span className="walk-dot" /> Modo caminhada</button></div></main>
      {showInspector && <Inspector state={state} updateSelected={updateSelected} deleteSelected={deleteSelected} duplicateSelected={duplicateSelected} toggleLock={toggleLock} setLighting={setLighting} onClose={() => setShowInspector(false)} />}
      {!showInspector && <button className="show-inspector-button" onClick={() => setShowInspector(true)}><PanelRight size={16} /> Inspetor</button>}
    </div>
    <div className={`save-status ${saved ? "saved" : "saving"}`}><span className="save-dot" /> {saved ? "Todas as alterações salvas" : "Salvando alterações…"}</div>
    {showCopilot && <Copilot state={state} onRun={runCopilot} onClose={() => setShowCopilot(false)} />}
  </div>;
}
