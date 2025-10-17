import React, { useRef, useState } from "react";

/**
 * App: La Llave del Abismo
 * - Personaje + stats (Cordura, Fragmentos, Salud)
 * - Inventario (vacío; se añade desde desplegable)
 * - Dados de Combate y Oportunidad con animación
 * - Total solo visual (aparece cuando ambos han sido tirados)
 */

const PERSONAJES = [
  "Detective","Matón","Bibliotecaria","Vidente",
  "Cazador","Anticuaria","Poseído","Lord",
];

const INVENTARIO_OPCIONES = [
  "pistola","escopeta","cuchillo","daga ritual","colgante",
  "látigo","agua bendita","lámpara","linterna","autómata",
];

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const rand6 = () => 1 + Math.floor(Math.random() * 6);

/** Dado 1–6 con pips; si value es null o >6, muestra número grande. */
function Dice({ value, rolling }: { value: number | null; rolling: boolean }) {
  const face = Number.isFinite(value as number) ? Math.floor(value as number) : NaN;
  const hasPips = face >= 1 && face <= 6;

  const base: React.CSSProperties = {
    position: "relative", width: 96, aspectRatio: "1 / 1",
    borderRadius: 16, border: "2px solid rgba(220,191,120,0.7)",
    background: "rgba(6,54,48,0.92)",
    boxShadow: "inset 0 0 0 3px rgba(0,0,0,.35), 0 12px 22px rgba(0,0,0,.55)",
    display: "grid", gridTemplateColumns: "repeat(3,1fr)", gridTemplateRows: "repeat(3,1fr)",
    gap: "10%", padding: "10%",
    animation: rolling ? "spin-smooth 0.9s ease-in-out" : "none",
  };

  return (
    <div style={base}>
      {Array.from({ length: 9 }).map((_, i) => {
        const visible =
          (face === 1 && i === 4) ||
          (face === 2 && (i === 0 || i === 8)) ||
          (face === 3 && (i === 0 || i === 4 || i === 8)) ||
          (face === 4 && [0, 2, 6, 8].includes(i)) ||
          (face === 5 && [0, 2, 4, 6, 8].includes(i)) ||
          (face === 6 && [0, 2, 3, 5, 6, 8].includes(i));
        const pos = [
          { gridColumn: "1", gridRow: "1" }, { gridColumn: "2", gridRow: "1" }, { gridColumn: "3", gridRow: "1" },
          { gridColumn: "1", gridRow: "2" }, { gridColumn: "2", gridRow: "2" }, { gridColumn: "3", gridRow: "2" },
          { gridColumn: "1", gridRow: "3" }, { gridColumn: "2", gridRow: "3" }, { gridColumn: "3", gridRow: "3" },
        ][i];
        return (
          <div key={i}
            style={{ ...pos, borderRadius: 9999, background: "#e9f6ef",
              boxShadow: "0 2px 6px rgba(0,0,0,.35)", opacity: visible && hasPips ? 1 : 0, transition: "opacity .2s" }}
          />
        );
      })}

      {!hasPips && (
        <div style={{ position:"absolute", inset:0, display:"grid", placeItems:"center",
          color:"#f6e9c9", fontWeight:900, fontSize:22 }}>
          {Number.isFinite(face) ? face : "—"}
        </div>
      )}

      <style>{`
        @keyframes spin-smooth {
          0% { transform: rotate(0) scale(1) }
          50% { transform: rotate(360deg) scale(1.05) }
          100% { transform: rotate(720deg) scale(1) }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  // Personaje y stats
  const [personaje, setPersonaje] = useState(PERSONAJES[0]);
  const [cordura, setCordura] = useState(5);
  const [fragmentos, setFragmentos] = useState(0);
  const [salud, setSalud] = useState(5);

  // Inventario (vacío; se añade desde selector)
  const [inventario, setInventario] = useState<string[]>([]);
  const invSelectRef = useRef<HTMLSelectElement | null>(null);

  // Dados
  const [valComb, setValComb] = useState(1);
  const [valOpo, setValOpo] = useState(1);
  const [hasCombate, setHasCombate] = useState(false);
  const [hasOpo, setHasOpo] = useState(false);
  const [rollingComb, setRollingComb] = useState(false);
  const [rollingOpo, setRollingOpo] = useState(false);
  const sumVal = hasCombate && hasOpo ? valComb + valOpo : null; // solo visual

  // Animación de tirada
  const rollWithAnim = (setter: (n: number) => void, onDone: (n: number) => void) => {
    let ticks = 0;
    const tmp = setInterval(() => {
      ticks++;
      setter(rand6());
      if (ticks > 12) {
        clearInterval(tmp);
        const fin = rand6();
        setter(fin);
        onDone(fin);
      }
    }, 60);
  };

  const rollCombate = () => {
    if (rollingComb) return;
    setRollingComb(true);
    rollWithAnim(setValComb, (fin) => { setValComb(fin); setHasCombate(true); setRollingComb(false); });
  };

  const rollOpo = () => {
    if (rollingOpo) return;
    setRollingOpo(true);
    rollWithAnim(setValOpo, (fin) => { setValOpo(fin); setHasOpo(true); setRollingOpo(false); });
  };

  // Inventario
  const addSelectedItem = () => {
    const sel = invSelectRef.current;
    const val = sel?.value || "";
    if (!val) return;
    if (inventario.includes(val)) return;
    setInventario((prev) => (prev.length < 10 ? [...prev, val] : prev));
    if (sel) sel.value = "";
  };
  const removeIndex = (i: number) =>
    setInventario((prev) => prev.filter((_, idx) => idx !== i));

  // Estilos inline (no dependemos de Tailwind)
  const container: React.CSSProperties = { minHeight:"100vh", background:"#0e3b37", color:"#f6f2e8",
    display:"flex", justifyContent:"center", padding:12 };
  const wrap: React.CSSProperties = { width:"min(520px,96vw)" };
  const title: React.CSSProperties = { textAlign:"center", color:"#dcbf78", textTransform:"uppercase",
    letterSpacing:".12em", fontWeight:800, textShadow:"0 2px 8px rgba(0,0,0,.6)", margin:"6px 0 12px" };
  const card: React.CSSProperties = { background:"rgba(2,30,28,.55)", border:"1px solid rgba(220,191,120,.35)",
    borderRadius:16, boxShadow:"0 10px 24px rgba(0,0,0,.45), inset 0 0 0 2px rgba(0,0,0,.3)", padding:12 };
  const btn: React.CSSProperties = { background:"rgba(6,54,48,.7)", border:"1px solid rgba(220,191,120,.5)",
    color:"#fff", padding:"6px 10px", borderRadius:10, cursor:"pointer" };
  const selectInput: React.CSSProperties = { background:"rgba(6,54,48,.6)", border:"1px solid rgba(220,191,120,.5)",
    color:"#fff", padding:"6px 8px", borderRadius:10 };

  return (
    <div style={container}>
      <div style={wrap}>
        <h1 style={title}>La llave del abismo</h1>

        {/* Personaje + Inventario */}
        <div style={card}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <h2 style={{ margin:0, fontSize:14, textTransform:"uppercase", letterSpacing:".08em" }}>Personaje</h2>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <label style={{ fontSize:12, opacity:.9 }}>Tipo</label>
              <select value={personaje} onChange={(e) => setPersonaje(e.target.value)} style={selectInput}>
                {PERSONAJES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          {[
            { label: "Cordura", val: cordura, set: setCordura, min: 0, max: 12 },
            { label: "Fragmentos de llave", val: fragmentos, set: setFragmentos, min: 0, max: 9 },
            { label: "Salud", val: salud, set: setSalud, min: 0, max: 12 },
          ].map((s) => (
            <div key={s.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <span>{s.label}</span>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <button onClick={() => s.set(clamp(s.val - 1, s.min, s.max))} style={btn}>-</button>
                <span style={{ minWidth:36, textAlign:"center", fontWeight:800 }}>{s.val}</span>
                <button onClick={() => s.set(clamp(s.val + 1, s.min, s.max))} style={btn}>+</button>
              </div>
            </div>
          ))}

          {/* Inventario */}
          <div style={{ marginTop:12 }}>
            <h3 style={{ margin:"0 0 8px", fontSize:12, textTransform:"uppercase", letterSpacing:".08em" }}>Inventario</h3>
            <div style={{ display:"flex", gap:8, marginBottom:12 }}>
              <select ref={invSelectRef} defaultValue="" style={{ ...selectInput, flex:1 }}>
                <option value="" disabled>Elige un objeto…</option>
                {INVENTARIO_OPCIONES.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <button onClick={addSelectedItem} style={btn}>Añadir</button>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {Array.from({ length: 10 }).map((_, i) => {
                const item = inventario[i];
                return (
                  <div key={i} style={{
                    position:"relative", height:88, display:"flex", alignItems:"center", justifyContent:"center",
                    background:"rgba(6,54,48,.35)", border:"1px solid rgba(220,191,120,.35)", borderRadius:14, padding:8, textAlign:"center"
                  }}>
                    {item ? (
                      <>
                        <span style={{ maxWidth:"85%", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{item}</span>
                        <button onClick={() => removeIndex(i)} style={{ ...btn, position:"absolute", right:8, top:8, padding:"2px 8px", fontSize:12 }}>x</button>
                      </>
                    ) : (
                      <span style={{ opacity:.6 }}>(vacío)</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Combate */}
        <div style={{ ...card, marginTop:12 }}>
          <h2 style={{ margin:"0 0 10px", fontSize:12, textTransform:"uppercase", letterSpacing:".08em" }}>Combate</h2>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ fontSize:12, opacity:.9, marginBottom:6 }}>Dado de combate</div>
              <button onClick={rollCombate} style={{ background:"transparent", border:0, padding:0, cursor:"pointer" }}>
                <Dice value={valComb} rolling={rollingComb} />
              </button>
              <div style={{ marginTop:4, fontWeight:900, fontSize:22, color:"#dcbf78" }}>{valComb}</div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ fontSize:12, opacity:.9, marginBottom:6 }}>Tirada de oportunidad</div>
              <button onClick={rollOpo} style={{ background:"transparent", border:0, padding:0, cursor:"pointer" }}>
                <Dice value={valOpo} rolling={rollingOpo} />
              </button>
              <div style={{ marginTop:4, fontWeight:900, fontSize:22, color:"#dcbf78" }}>{valOpo}</div>
            </div>
          </div>

          <div style={{ marginTop:14, display:"flex", flexDirection:"column", alignItems:"center" }}>
            <div style={{ fontSize:12, opacity:.9, marginBottom:6 }}>Total (solo visual)</div>
            <Dice value={sumVal} rolling={false} />
            <div style={{ marginTop:4, fontWeight:900, fontSize:22, color:"#dcbf78" }}>{sumVal ?? "—"}</div>
          </div>
        </div>

      </div>
    </div>
  );
}
