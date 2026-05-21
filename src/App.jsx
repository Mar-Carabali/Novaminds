import { useState, useRef, useEffect } from "react";
import {
  Shield, Zap, Clock, FileText, CheckCircle, ArrowRight,
  Brain, Upload, X, Send, ChevronDown, Star,
  Activity, Lock, Users, Loader2,
  HeartPulse, Stethoscope, BadgeCheck, Bell,
  Bot, Phone, Mail, MapPin, Menu, Paperclip, Quote
} from "lucide-react";
import "./App.css";

// ─────────────────────────────────────────────
//  DATOS ESTÁTICOS
// ─────────────────────────────────────────────
const ASEGURADORAS = [
  "Aseguradora del Sur",
  "Latina Seguros",
  "Equinoccial",
  "Pan American Life",
  "Seguros Constitución",
  "BMI del Ecuador",
];

const PROCEDIMIENTOS = [
  "Mastectomía parcial / total",
  "Biopsia quirúrgica mamaria",
  "Colecistectomía laparoscópica",
  "Artroplastia de rodilla",
  "Tiroidectomía",
  "Resección tumoral abdominal",
  "Otro (especificar)",
];

const BENEFITS = [
  { icon: Zap, title: "Aprobación en minutos", desc: "Nuestra IA analiza el expediente completo y emite una decisión clínica fundamentada en menos de 3 minutos.", color: "#1E6FBF", bg: "#EBF4FF" },
  { icon: Brain, title: "IA Clínica Certificada", desc: "Entrenada con millones de casos reales y alineada a guías internacionales como NICE, AHA y GPC.", color: "#0E9F6E", bg: "#ECFDF5" },
  { icon: Shield, title: "Seguridad y Privacidad", desc: "Cumplimiento total con NOM-024, HIPAA e ISO 27001. Los datos del paciente nunca salen de tu entorno.", color: "#7C3AED", bg: "#F5F3FF" },
  { icon: Users, title: "Multi-especialidad", desc: "Cardiología, oncología, ortopedia, neurología y más de 40 especialidades médicas cubiertas.", color: "#B45309", bg: "#FEF3C7" },
  { icon: Clock, title: "Disponible 24 / 7", desc: "Sin horarios de oficina. Las autorizaciones urgentes no esperan al siguiente día hábil.", color: "#DC2626", bg: "#FEF2F2" },
  { icon: FileText, title: "Trazabilidad Total", desc: "Cada decisión queda documentada con razonamiento clínico auditable, reduciendo disputas.", color: "#0369A1", bg: "#E0F2FE" },
];

const STEPS = [
  { num: "1", title: "El médico sube el expediente", desc: "Vía portal web, app móvil o integración directa con tu HIS/EMR. Soporta PDF, DICOM e imágenes.", icon: Upload, color: "#1E6FBF" },
  { num: "2", title: "La IA evalúa en segundos", desc: "Analiza diagnóstico, procedimiento, criterios de cobertura y evidencia clínica de forma simultánea.", icon: Brain, color: "#0E9F6E" },
  { num: "3", title: "Decisión fundamentada", desc: "Aprobación automática, solicitud de info adicional o rechazo justificado con cita clínica incluida.", icon: BadgeCheck, color: "#7C3AED" },
];

const TESTIMONIALS = [
  { name: "Dra. Ana Martínez", role: "Directora Médica, Hospital del Norte", text: "Redujimos el tiempo de pre-autorización de 72 horas a menos de 5 minutos. El impacto en la experiencia del paciente ha sido extraordinario.", avatar: "AM" },
  { name: "Lic. Carlos Vega", role: "Director de Operaciones, Seguros Salud+", text: "El nivel de precisión de la IA supera el 98 %. Hemos eliminado prácticamente todas las autorizaciones manuales de rutina.", avatar: "CV" },
  { name: "Dr. Roberto Fuentes", role: "Jefe de Cirugía, Clínica Médica Sur", text: "Antes perdía horas al teléfono. Ahora cargo el expediente y en minutos tengo la aprobación. Mis pacientes lo agradecen.", avatar: "RF" },
];

// ─────────────────────────────────────────────
//  LÓGICA DE PASOS DEL CHATBOT
// ─────────────────────────────────────────────
const TOTAL_STEPS = 9;

function initialState() {
  return {
    step: 0,
    nombre: "", cedula: "", aseguradora: "", poliza: "",
    sintoma: "", procedimiento: "", archivo: null,
    error: "",
  };
}

function validateCedula(c) {
  if (!/^\d{10}$/.test(c)) return "La cédula debe tener exactamente 10 dígitos.";
  const prov = parseInt(c.slice(0, 2));
  if (prov < 1 || prov > 24) return "Los primeros dos dígitos no corresponden a una provincia válida.";
  return "";
}

function validatePoliza(p) {
  if (p.trim().length < 5) return "El número de póliza parece demasiado corto.";
  return "";
}

function getBotMessage(step, data) {
  switch (step) {
    case 0: return { text: "👋 Hola, soy el asistente de MediSure AI.\n\nEstoy aquí para ayudarte a iniciar tu solicitud de pre-autorización quirúrgica.\n\n¿Cuál es tu **nombre completo**?" };
    case 1: return { text: `Gracias, ${data.nombre.split(" ")[0]}. 👍\n\n¿Cuál es tu **número de cédula** ecuatoriana?` };
    case 2: return { text: "Entendido. ¿Con qué **aseguradora** tienes tu póliza médica?", chips: ASEGURADORAS };
    case 3: return { text: `Perfecto. ¿Cuál es tu **número de póliza** de ${data.aseguradora}?` };
    case 4: return { text: "Déjame verificar tus datos antes de continuar...", verify: true };
    case 5: return { text: "✅ Datos verificados correctamente.\n\nAhora cuéntame **qué te pasa** o **por qué necesitas la cirugía**. Puedes describirlo con tus propias palabras." };
    case 6: return { text: "Entendido. ¿Cuál es el **procedimiento quirúrgico** que necesitas?", chips: PROCEDIMIENTOS };
    case 7: return { text: `Registré el procedimiento: **${data.procedimiento}**.\n\nAhora necesito que **adjuntes el informe médico en PDF** (puede incluir resultados de laboratorio, imágenes o el informe del médico tratante).\n\nHaz clic en la zona de carga o arrastra tu archivo.`, upload: true };
    case 8: return { text: "⏳ Analizando tu expediente...\n\nEstoy verificando cobertura, período de carencia y documentación.", loading: true };
    case 9: return {
      text: "✅ **Pre-autorización aprobada**\n\nCódigo de caso: **CASO-2025-0034**\nProcedimiento: " + data.procedimiento + "\nAseguradora: " + data.aseguradora + "\nMonto cubierto estimado: hasta **$35 000 USD** (sujeto a auditoría)\nCopago estimado: **10 %**\n\nHemos enviado el código a tu correo y WhatsApp. Muéstraselo al médico tratante.",
      type: "success",
    };
    default: return { text: "" };
  }
}

// ─────────────────────────────────────────────
//  MODAL SEGUIMIENTO
// ─────────────────────────────────────────────
const TRACKING_STEPS = [
  { id: 1, label: "Información del paciente", desc: "Datos personales y póliza recibidos", icon: FileText },
  { id: 2, label: "Documentos adjuntos", desc: "Solicitud médica y póliza cargadas", icon: Paperclip },
  { id: 3, label: "Validación clínica", desc: "IA verificando cobertura y criterios médicos", icon: Brain },
  { id: 4, label: "Resultado", desc: "Aprobación o rechazo con justificación", icon: BadgeCheck },
];

function SeguimientoModal({ onClose, trackingCode }) {
  const completedSteps = 2;
  const activeStep = 3;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,30,46,.6)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 16,
    }}>
      <div style={{
        background: "#fff", borderRadius: 28, width: "100%", maxWidth: 560,
        boxShadow: "0 32px 100px rgba(15,30,46,.28)", overflow: "hidden",
        animation: "slideUp .3s ease",
      }}>
        <div style={{ background: "linear-gradient(135deg,#0F1E2E,#1E3A5F)", padding: "28px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, background: "rgba(255,255,255,.12)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Activity size={22} color="#60A5FA" />
            </div>
            <div>
              <p style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 18, color: "#fff", lineHeight: 1.2 }}>Seguimiento de Solicitud</p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,.6)", marginTop: 3 }}>Estado en tiempo real de tu pre-autorización</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,.1)", border: "none", borderRadius: 10, width: 34, height: 34, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ background: "#EBF4FF", padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1.5px solid #C2D9F0" }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: "#8AAAC0", letterSpacing: ".08em", textTransform: "uppercase" }}>Código de seguimiento</p>
            <p style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 20, color: "#1E4079", marginTop: 2 }}>{trackingCode || "SEG-2025-0041"}</p>
          </div>
          <a href={`https://medisure.ai/seguimiento/${trackingCode || "SEG-2025-0041"}`}
            target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 13, fontWeight: 700, color: "#1E6FBF", textDecoration: "none", display: "flex", alignItems: "center", gap: 5, background: "#fff", padding: "8px 16px", borderRadius: 10, border: "1.5px solid #C2D9F0" }}>
            Ver enlace de seguimiento <ArrowRight size={13} />
          </a>
        </div>

        <div style={{ padding: "32px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {TRACKING_STEPS.map((s, idx) => {
              const done = idx + 1 <= completedSteps;
              const active = idx + 1 === activeStep;
              const pending = idx + 1 > activeStep;
              return (
                <div key={s.id} style={{ display: "flex", gap: 18, position: "relative" }}>
                  {idx < TRACKING_STEPS.length - 1 && (
                    <div style={{
                      position: "absolute", left: 21, top: 48, width: 2, height: "calc(100% - 20px)",
                      background: done ? "#10B981" : "#E0EDF8", borderRadius: 2, zIndex: 0,
                    }} />
                  )}
                  <div style={{
                    width: 44, height: 44, borderRadius: "50%", flexShrink: 0, zIndex: 1,
                    background: done ? "#10B981" : active ? "#1E6FBF" : "#F0F4F8",
                    border: `3px solid ${done ? "#10B981" : active ? "#1E6FBF" : "#E0EDF8"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: active ? "0 0 0 6px rgba(30,111,191,.12)" : "none",
                    transition: "all .3s",
                  }}>
                    {done
                      ? <CheckCircle size={20} color="#fff" />
                      : <s.icon size={18} color={active ? "#fff" : "#8AAAC0"} />
                    }
                  </div>
                  <div style={{ paddingBottom: 28, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                      <p style={{ fontWeight: 700, fontSize: 15, color: done ? "#065F46" : active ? "#1E4079" : "#8AAAC0" }}>{s.label}</p>
                      {done && <span style={{ fontSize: 11, fontWeight: 700, color: "#10B981", background: "#ECFDF5", padding: "2px 8px", borderRadius: 6 }}>Completado</span>}
                      {active && <span style={{ fontSize: 11, fontWeight: 700, color: "#1E6FBF", background: "#EBF4FF", padding: "2px 8px", borderRadius: 6, display: "flex", alignItems: "center", gap: 4 }}>
                        <Loader2 size={10} style={{ animation: "spin 1s linear infinite" }} /> En proceso
                      </span>}
                      {pending && <span style={{ fontSize: 11, fontWeight: 700, color: "#8AAAC0", background: "#F0F4F8", padding: "2px 8px", borderRadius: 6 }}>Pendiente</span>}
                    </div>
                    <p style={{ fontSize: 13, color: "#8AAAC0", marginTop: 3 }}>{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ background: "#F7FAFC", borderRadius: 14, padding: "16px 20px", marginTop: 4, display: "flex", alignItems: "center", gap: 12, border: "1.5px solid #E8F0F8" }}>
            <Bell size={16} color="#1E6FBF" />
            <p style={{ fontSize: 13, color: "#4A6880", lineHeight: 1.5 }}>
              Recibirás una notificación por correo y WhatsApp cuando haya un cambio en el estado de tu solicitud.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  EXTRACCIÓN DE PDF (compartida)
// ─────────────────────────────────────────────
async function extractTextFromPDF(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const typedArray = new Uint8Array(e.target.result);
        if (!window.pdfjsLib) {
          await new Promise((res, rej) => {
            const script = document.createElement("script");
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
            script.onload = () => {
              window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
              res();
            };
            script.onerror = rej;
            document.head.appendChild(script);
          });
        }
        const pdf = await window.pdfjsLib.getDocument({ data: typedArray }).promise;
        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          fullText += textContent.items.map(item => item.str).join(" ") + "\n";
        }
        resolve(fullText);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// ─────────────────────────────────────────────
//  PARSER DE CAMPOS MÉDICOS
// ─────────────────────────────────────────────
function parseMedicalFields(text) {
  const t = text;

  const find = (patterns) => {
    for (const pattern of patterns) {
      const m = t.match(pattern);
      if (m && m[1] && m[1].trim()) return m[1].trim();
    }
    return null;
  };

  // Nombre completo
  const nombreCompleto = find([
    /Nombre completo[:\s]+([A-ZÁÉÍÓÚÑ ]{5,60})/i,
    /Paciente[:\s]+([A-ZÁÉÍÓÚÑ ]{5,60})/i,
    /Nombres? y Apellidos?[:\s]+([A-ZÁÉÍÓÚÑ ]{5,60})/i,
  ]);

  let Nombres = null, Nombre = null, Apellidos = null;
  if (nombreCompleto) {
    const partes = nombreCompleto.toUpperCase().trim().split(/\s+/);
    if (partes.length >= 3) {
      Apellidos = partes.slice(0, 2).join(" ");
      Nombre = partes.slice(2).join(" ");
      Nombres = nombreCompleto.toUpperCase().trim();
    } else if (partes.length === 2) {
      Apellidos = partes[0];
      Nombre = partes[1];
      Nombres = nombreCompleto.toUpperCase().trim();
    } else {
      Nombres = nombreCompleto.toUpperCase().trim();
    }
  }

  // Cédula
  const cedula = find([
    /[Cc][eé]dula[^:]*?[:\s]+(\d{10})/,
    /C\.?I\.?[:\s]+(\d{10})/,
    /Identificaci[oó]n[^:]*?[:\s]+(\d{10})/,
  ]);

  // Género
  let genero = null;
  if (/femenin[ao]/i.test(t)) genero = "FEMENINO";
  else if (/masculin[ao]/i.test(t)) genero = "MASCULINO";

  // Fecha del documento
  let fecha = null;
  const fechaPatterns = [
    /[Ff]echa de emisi[oó]n[:\s]+(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,
    /[Ff]echa[:\s]+(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,
    /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,
  ];
  for (const p of fechaPatterns) {
    const m = t.match(p);
    if (m) {
      const day = m[1].padStart(2, "0");
      const month = m[2].padStart(2, "0");
      const year = m[3];
      fecha = `${year}-${month}-${day}`;
      break;
    }
  }

  // Hora
  const hora = find([
    /[Hh]ora[:\s]+(\d{1,2}:\d{2})/,
    /(\d{2}:\d{2})\s*hrs?/i,
  ]);

  // Historia clínica
  let hc = null;
  const hcMatch = t.match(/(?:Historia Cl[ií]nica|HC)[^:]*?[:\s#]+(?:HC-\d+-)?(\d+)/i);
  if (hcMatch) hc = parseInt(hcMatch[1].replace(/\D/g, ""), 10) || null;

  // Tipo de ingreso
  let tipo_ingreso = null;
  if (/emergencia/i.test(t)) tipo_ingreso = "EMERGENCIA";
  else if (/consulta externa/i.test(t)) tipo_ingreso = "CONSULTA EXTERNA";
  else if (/hospitalizaci[oó]n/i.test(t)) tipo_ingreso = "HOSPITALIZACIÓN";

  // CIE-10 principal
  const cie10 = find([
    /C[oó]digo CIE-?10[^:]*?[:\s]+([A-Z]\d{2}\.?\d*)/i,
    /CIE-?10[^:]*?principal[^:]*?[:\s]+([A-Z]\d{2}\.?\d*)/i,
    /Diagn[oó]stico principal[\s\S]{0,80}?([A-Z]\d{2}\.?\d+)/,
  ]);

  // Diagnóstico principal
  const diagnostico = find([
    /Diagn[oó]stico principal[:\s]+([A-ZÁÉÍÓÚÑ ,\(\)\/a-záéíóúñ]{5,120})/i,
    /Diagn[oó]stico[:\s]+([A-ZÁÉÍÓÚÑ ,\(\)\/a-záéíóúñ]{5,120})(?:\s*C[oó]digo|\n)/i,
  ]);

  // CIE-10 asociado
  const cie10asociado = find([
    /CIE-?10 secundario[^:]*?[:\s]+([A-Z]\d{2}\.?\d*)/i,
    /Diagn[oó]stico secundario[\s\S]{0,60}?([A-Z]\d{2}\.?\d+)/,
    /C[oó]digo CIE-?10 asociado[^:]*?[:\s]+([A-Z]\d{2}\.?\d*)/i,
  ]);

  // Diagnóstico asociado
  const diagnosticoasoiado = find([
    /Diagn[oó]stico secundario\s*\d*[:\s]+([A-ZÁÉÍÓÚÑ ,\(\)\/a-záéíóúñ]{5,120})/i,
    /Diagn[oó]stico asociado[:\s]+([A-ZÁÉÍÓÚÑ ,\(\)\/a-záéíóúñ]{5,120})/i,
  ]);

  // Hallazgo clínico
  const hallazgo = find([
    /(?:Hallazgo|Examen f[ií]sico|Exploraci[oó]n)[:\s]+([^\n]{20,300})/i,
    /hallazgos?[:\s]+([^\n]{20,300})/i,
  ]);

  // Cuadro clínico / motivo de consulta
  const cuadro = find([
    /Motivo de consulta[:\s]+([\s\S]{20,400}?)(?=Tiempo de evoluci[oó]n|Antecedentes|\n\n)/i,
    /[Cc]uadro cl[ií]nico[:\s]+([\s\S]{20,300}?)(?=\n\n|Diagn[oó]stico)/i,
    /Anamnesis[:\s]+([\s\S]{20,300}?)(?=\n\n)/i,
  ]);

  // Resumen / justificación
  const resumen = find([
    /[Jj]ustificaci[oó]n cl[ií]nica[^:]*?[:\s]+([\s\S]{20,400}?)(?=Procedimiento|\n\n)/i,
    /[Rr]esumen[:\s]+([\s\S]{20,300}?)(?=\n\n)/i,
    /[Pp]lan terap[eé]utico[:\s]+([\s\S]{20,300}?)(?=\n\n)/i,
  ]);

  // ── Procedimiento quirúrgico principal ──
  // Captura el nombre del procedimiento antes del código CPT y la palabra "Principal"
  // Ejemplo de texto en el PDF:
  // "HERNIOPLASTIA INGUINAL POR VÍA ANTERIOR CON COLOCACIÓN DE MALLA 53720 Principal"
 const procedimiento = find([
  // Ancla después de "Prioridad" (fin del header de tabla) y toma lo que viene antes del código CPT
  /Prioridad\s+([A-ZÁÉÍÓÚÑ\/][A-ZÁÉÍÓÚÑ \/]{2,80}?)\s+\d{4,6}/i,
  // Fallback: nombre seguido de código CPT y palabra "Principal"
  /([A-ZÁÉÍÓÚÑ\/][A-ZÁÉÍÓÚÑ \/]{2,60}?)\s+\d{4,6}\s+Principal/i,
]);

  // Número de póliza
  const numero_poliza = find([
    /N[uú]mero de p[oó]liza[:\s]+([A-Z0-9\-]{5,30})/i,
    /P[oó]liza[:\s#]+([A-Z0-9\-]{5,30})/i,
    /N[°º]?\s*p[oó]liza[:\s]+([A-Z0-9\-]{5,30})/i,
  ]);

  return {
    Nombres:            Nombres            || "",
    Nombre:             Nombre             || "",
    Apellidos:          Apellidos          || "",
    cedula:             cedula             || "",
    genero:             genero             || "",
    fecha:              fecha              || "",
    hora:               hora               || "",
    hc:                 hc                 || null,
    tipo_ingreso:       tipo_ingreso       || "",
    cie10:              cie10              ? cie10.toUpperCase()                    : "",
    diagnostico:        diagnostico        ? diagnostico.toUpperCase().trim()       : "",
    cie10asociado:      cie10asociado      ? cie10asociado.toUpperCase()            : "",
    diagnosticoasoiado: diagnosticoasoiado ? diagnosticoasoiado.toUpperCase().trim(): "",
    hallazgo:           hallazgo           ? hallazgo.trim()                        : "",
    cuadro:             cuadro             ? cuadro.trim().replace(/\s+/g, " ")    : "",
    resumen:            resumen            ? resumen.trim().replace(/\s+/g, " ")   : "",
    numero_poliza:      numero_poliza      || "",
    procedimiento:      procedimiento      ? procedimiento.trim().replace(/\s+/g, " ") : "",
  };
}

// ─────────────────────────────────────────────
//  MODAL PRE-AUTORIZACIÓN QUIRÚRGICA
// ─────────────────────────────────────────────
function PreAuthModal({ onClose, onOpenSeguimiento }) {
  const [form, setForm] = useState({
    nombre: "", apellido: "", cedula: "", aseguradora: "", poliza: "", email: "",
  });
  const [solicitudFile, setSolicitudFile] = useState(null);
  const [polizaFile, setPolizaFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [errors, setErrors] = useState({});
  const [trackingCode] = useState(() => `SEG-2025-${String(Math.floor(Math.random() * 9000) + 1000)}`);
  const solicitudRef = useRef(null);
  const polizaRef = useRef(null);

  function validate() {
    const e = {};
    if (!form.nombre.trim()) e.nombre = "Requerido";
    if (!form.apellido.trim()) e.apellido = "Requerido";
    if (!/^\d{10}$/.test(form.cedula)) e.cedula = "Debe tener 10 dígitos";
    if (!form.aseguradora) e.aseguradora = "Selecciona una aseguradora";
    if (form.poliza.trim().length < 5) e.poliza = "Número de póliza inválido";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Correo electrónico inválido";
    if (!solicitudFile) e.solicitud = "Adjunta la solicitud médica";
    if (!polizaFile) e.polizaDoc = "Adjunta el documento de póliza";
    return e;
  }

  const [webhookError, setWebhookError] = useState("");

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
      reader.readAsDataURL(file);
    });
  }

  async function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});
    setWebhookError("");
    setStatus("saving");

    try {
      const [solicitudB64, polizaB64] = await Promise.all([
        solicitudFile ? readFileAsBase64(solicitudFile) : Promise.resolve(null),
        polizaFile    ? readFileAsBase64(polizaFile)    : Promise.resolve(null),
      ]);

      let extracted = {
        Nombres: null, Nombre: null, Apellidos: null, cedula: null,
        genero: null, fecha: null, hora: null, hc: null, tipo_ingreso: null,
        cie10: null, diagnostico: null, cie10asociado: null, diagnosticoasoiado: null,
        hallazgo: null, cuadro: null, resumen: null, numero_poliza: null,
        procedimiento: null,
      };

      if (solicitudFile && solicitudFile.type === "application/pdf") {
        try {
          const pdfText = await extractTextFromPDF(solicitudFile);
          const parsed = parseMedicalFields(pdfText);
          extracted = { ...extracted, ...parsed };
        } catch (pdfErr) {
          console.warn("PDF.js error:", pdfErr.message);
        }
      }

      const payload = {
        Nombres:                  extracted.Nombres,
        Nombre:                   extracted.Nombre,
        Apellidos:                extracted.Apellidos,
        cedula:                   extracted.cedula,
        genero:                   extracted.genero,
        fecha:                    extracted.fecha,
        hora:                     extracted.hora,
        hc:                       extracted.hc,
        tipo_ingreso:             extracted.tipo_ingreso,
        cie10:                    extracted.cie10,
        diagnostico:              extracted.diagnostico,
        cie10asociado:            extracted.cie10asociado,
        diagnosticoasoiado:       extracted.diagnosticoasoiado,
        hallazgo:                 extracted.hallazgo,
        cuadro:                   extracted.cuadro,
        resumen:                  extracted.resumen,
        numero_poliza:            extracted.numero_poliza,
        // ── CAMPO NUEVO ──
        Procedimiento:            extracted.procedimiento || "",
        // ─────────────────
        estado_poliza:            "",
        titular:                  "",
        cobertura_honorarios:     null,
        deducible:                null,
        aseguradora:              "",
        fecha_inicio:             "",
        fecha_fin:                "",
        emergencia:               null,
        uci:                      null,
        maternidad:               null,
        dias_hospitalizacion_max: null,
        cobertura_hospitalaria:   null,
        cobertura_quirurgica:     null,
        cobertura_anestesia:      null,
        copago:                   null,
        plan:                     "",
        parentesco:               "",
        enfermedades_preexistentes: null,
        requiere_preautorizacion: null,
        observaciones:            "",
        contacto_seguro:          "",
        documento_poliza: polizaB64 ? {
          nombre: polizaFile.name,
          tipo:   polizaFile.type,
          tamano: polizaFile.size,
          base64: polizaB64,
        } : null,
        documento: solicitudFile ? URL.createObjectURL(solicitudFile) : null,
      };

      const res = await fetch("https://codeveloper.app.n8n.cloud/webhook-test/91157642-a960-43e4-bacb-b5f703394683", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        setWebhookError(`Error HTTP ${res.status}: ${txt.slice(0, 200)}`);
        setStatus("idle");
        return;
      }
    } catch (err) {
      setWebhookError(`Error de red / CORS: ${err.message}`);
      setStatus("idle");
      return;
    }

    await new Promise(r => setTimeout(r, 1200));
    setStatus("confirming");
    await new Promise(r => setTimeout(r, 2200));
    setStatus("done");
  }

  const inputStyle = (field) => ({
    width: "100%", padding: "11px 14px", borderRadius: 10, fontSize: 14,
    border: `1.5px solid ${errors[field] ? "#EF4444" : "#C2D9F0"}`,
    outline: "none", background: "#F7FAFC", color: "#1A2B3C",
    fontFamily: "inherit", boxSizing: "border-box",
    transition: "border-color .2s",
  });

  const labelStyle = { fontSize: 12.5, fontWeight: 700, color: "#4A6880", marginBottom: 5, display: "block", letterSpacing: ".03em", textTransform: "uppercase" };

  function FileZone({ label, file, setFile, inputRef, errorKey }) {
    return (
      <div>
        <span style={labelStyle}>{label}</span>
        <div
          onClick={() => inputRef.current?.click()}
          style={{
            border: `1.5px dashed ${errors[errorKey] ? "#EF4444" : file ? "#10B981" : "#B3D0EE"}`,
            borderRadius: 10, padding: "14px 16px", cursor: "pointer",
            background: file ? "#ECFDF5" : "#F7FAFC",
            display: "flex", alignItems: "center", gap: 10,
            transition: "all .2s",
          }}
        >
          {file ? <CheckCircle size={18} color="#10B981" /> : <Upload size={18} color="#1E6FBF" />}
          <div style={{ flex: 1, overflow: "hidden" }}>
            {file
              ? <p style={{ fontSize: 13, fontWeight: 700, color: "#065F46", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</p>
              : <p style={{ fontSize: 13, color: "#8AAAC0" }}>Haz clic para subir <span style={{ color: "#1E6FBF", fontWeight: 700 }}>PDF, JPG o PNG</span></p>
            }
          </div>
          {file && (
            <button onClick={e => { e.stopPropagation(); setFile(null); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#8AAAC0", padding: 0 }}>
              <X size={15} />
            </button>
          )}
        </div>
        {errors[errorKey] && <p style={{ fontSize: 11.5, color: "#EF4444", marginTop: 4 }}>{errors[errorKey]}</p>}
        <input ref={inputRef} type="file" accept=".pdf,.jpg,.png" style={{ display: "none" }}
          onChange={e => { if (e.target.files[0]) setFile(e.target.files[0]); }} />
      </div>
    );
  }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,30,46,.55)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 16,
    }}>
      <div style={{
        background: "#fff", borderRadius: 24, width: "100%", maxWidth: 540,
        boxShadow: "0 24px 80px rgba(15,30,46,.22)", overflow: "hidden",
        animation: "slideUp .3s ease",
      }}>
        <div style={{ background: "linear-gradient(135deg,#1E6FBF,#1557A0)", padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, background: "rgba(255,255,255,.15)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Stethoscope size={20} color="#fff" />
            </div>
            <div>
              <p style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 17, color: "#fff", lineHeight: 1.2 }}>Pre-autorización Quirúrgica</p>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,.72)", marginTop: 2 }}>Complete todos los campos y adjunte los documentos</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,.15)", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: "28px", maxHeight: "70vh", overflowY: "auto" }}>

          {status === "done" ? (
            <div style={{ textAlign: "center", padding: "16px 0 8px" }}>
              <div style={{ width: 72, height: 72, background: "#ECFDF5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <CheckCircle size={36} color="#10B981" />
              </div>
              <h3 style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 22, color: "#065F46", marginBottom: 10 }}>¡Datos guardados!</h3>
              <p style={{ fontSize: 14.5, color: "#4A6880", lineHeight: 1.7, marginBottom: 16 }}>
                Tu solicitud ha sido recibida correctamente.<br />
                <strong style={{ color: "#1E6FBF" }}>Verificando información…</strong>
              </p>
              <div style={{ background: "#EBF4FF", borderRadius: 14, padding: "16px 20px", marginBottom: 16, border: "1.5px solid #C2D9F0", textAlign: "left" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#8AAAC0", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 6 }}>Número de seguimiento</p>
                <p style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 20, color: "#1E4079", marginBottom: 10 }}>{trackingCode}</p>
                <a href={`https://medisure.ai/seguimiento/${trackingCode}`} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 13, fontWeight: 700, color: "#1E6FBF", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5 }}>
                  🔗 Ver enlace de seguimiento <ArrowRight size={13} />
                </a>
              </div>
              <p style={{ fontSize: 13, color: "#8AAAC0", marginBottom: 20 }}>Te notificaremos el resultado de la pre-autorización a la brevedad.</p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                <button onClick={() => onOpenSeguimiento(trackingCode)} className="btn-outline" style={{ padding: "11px 20px", borderRadius: 12, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <Activity size={15} /> Ver seguimiento
                </button>
                <button onClick={onClose} className="btn-primary" style={{ padding: "11px 24px", borderRadius: 12, fontSize: 14 }}>
                  Cerrar
                </button>
              </div>
            </div>
          ) : status === "confirming" ? (
            <div style={{ textAlign: "center", padding: "24px 0" }}>
              <Loader2 size={42} color="#1E6FBF" style={{ animation: "spin 1s linear infinite", margin: "0 auto 18px", display: "block" }} />
              <p style={{ fontWeight: 700, fontSize: 15, color: "#1E4079", marginBottom: 6 }}>Verificando información…</p>
              <p style={{ fontSize: 13, color: "#8AAAC0" }}>Estamos validando tu póliza y datos del paciente.</p>
            </div>
          ) : status === "saving" ? (
            <div style={{ textAlign: "center", padding: "24px 0" }}>
              <Loader2 size={42} color="#1E6FBF" style={{ animation: "spin 1s linear infinite", margin: "0 auto 18px", display: "block" }} />
              <p style={{ fontWeight: 700, fontSize: 15, color: "#1E4079", marginBottom: 6 }}>Guardando datos…</p>
              <p style={{ fontSize: 13, color: "#8AAAC0" }}>Por favor espera un momento.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={labelStyle}>Nombre</label>
                  <input style={inputStyle("nombre")} value={form.nombre} placeholder="Ej: Juan"
                    onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} />
                  {errors.nombre && <p style={{ fontSize: 11.5, color: "#EF4444", marginTop: 4 }}>{errors.nombre}</p>}
                </div>
                <div>
                  <label style={labelStyle}>Apellido</label>
                  <input style={inputStyle("apellido")} value={form.apellido} placeholder="Ej: Pérez"
                    onChange={e => setForm(f => ({ ...f, apellido: e.target.value }))} />
                  {errors.apellido && <p style={{ fontSize: 11.5, color: "#EF4444", marginTop: 4 }}>{errors.apellido}</p>}
                </div>
              </div>

              <div>
                <label style={labelStyle}>Cédula del paciente</label>
                <input style={inputStyle("cedula")} value={form.cedula} placeholder="10 dígitos"
                  maxLength={10} onChange={e => setForm(f => ({ ...f, cedula: e.target.value.replace(/\D/g, "") }))} />
                {errors.cedula && <p style={{ fontSize: 11.5, color: "#EF4444", marginTop: 4 }}>{errors.cedula}</p>}
              </div>

              <div>
                <label style={labelStyle}>Aseguradora</label>
                <select style={{ ...inputStyle("aseguradora"), appearance: "none" }}
                  value={form.aseguradora} onChange={e => setForm(f => ({ ...f, aseguradora: e.target.value }))}>
                  <option value="">Selecciona una aseguradora...</option>
                  {ASEGURADORAS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                {errors.aseguradora && <p style={{ fontSize: 11.5, color: "#EF4444", marginTop: 4 }}>{errors.aseguradora}</p>}
              </div>

              <div>
                <label style={labelStyle}>N° de Póliza</label>
                <input style={inputStyle("poliza")} value={form.poliza} placeholder="Ej: POL-0012345"
                  onChange={e => setForm(f => ({ ...f, poliza: e.target.value }))} />
                {errors.poliza && <p style={{ fontSize: 11.5, color: "#EF4444", marginTop: 4 }}>{errors.poliza}</p>}
              </div>

              <div>
                <label style={labelStyle}>Correo electrónico</label>
                <div style={{ position: "relative" }}>
                  <Mail size={15} color="#8AAAC0" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                  <input
                    style={{ ...inputStyle("email"), paddingLeft: 36 }}
                    value={form.email}
                    placeholder="paciente@correo.com"
                    type="email"
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  />
                </div>
                {errors.email && <p style={{ fontSize: 11.5, color: "#EF4444", marginTop: 4 }}>{errors.email}</p>}
              </div>

              <div style={{ borderTop: "1.5px solid #EBF4FF", paddingTop: 4 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#1E6FBF", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <Paperclip size={13} /> Documentos requeridos
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <FileZone label="1. Solicitud médica" file={solicitudFile} setFile={setSolicitudFile} inputRef={solicitudRef} errorKey="solicitud" />
                  <FileZone label="2. Documento de póliza" file={polizaFile} setFile={setPolizaFile} inputRef={polizaRef} errorKey="polizaDoc" />
                </div>
              </div>

              {webhookError && (
                <div style={{ background: "#FEF2F2", border: "1.5px solid #FECACA", borderRadius: 10, padding: "12px 16px" }}>
                  <p style={{ fontSize: 12.5, color: "#DC2626", fontWeight: 700, marginBottom: 4 }}>⚠️ No se pudo conectar con el servidor</p>
                  <p style={{ fontSize: 11.5, color: "#991B1B", fontFamily: "monospace", wordBreak: "break-all" }}>{webhookError}</p>
                  <p style={{ fontSize: 11.5, color: "#DC2626", marginTop: 6 }}>Revisa la consola del navegador (F12 → Console) para más detalles.</p>
                </div>
              )}

              <button
                className="btn-primary"
                onClick={handleSubmit}
                style={{ padding: "14px", borderRadius: 12, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
                Guardar y enviar solicitud <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
export default function MediSureLight() {
  const [chatOpen, setChatOpen] = useState(false);
  const [preAuthOpen, setPreAuthOpen] = useState(false);
  const [seguimientoOpen, setSeguimientoOpen] = useState(false);
  const [activeTrackingCode, setActiveTrackingCode] = useState("");
  const [data, setData] = useState(initialState());
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [shakeInput, setShakeInput] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (chatOpen && messages.length === 0) {
      pushBot(getBotMessage(0, data));
    }
  }, [chatOpen]);

  function pushBot(msg) {
    setMessages(prev => [...prev, { role: "ai", ...msg }]);
  }
  function pushUser(text) {
    setMessages(prev => [...prev, { role: "user", text }]);
  }

  function triggerShake() {
    setShakeInput(true);
    setTimeout(() => setShakeInput(false), 400);
  }

  async function advance(nextStep, newData) {
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    setLoading(false);

    const msg = getBotMessage(nextStep, newData);

    if (nextStep === 4) {
      pushBot(msg);
      await new Promise(r => setTimeout(r, 1200));
      setData(d => ({ ...d, step: 5 }));
      pushBot(getBotMessage(5, newData));
      return;
    }

    // Paso 8: procesar PDF → extraer campos → enviar a n8n → paso 9
    if (nextStep === 8) {
      pushBot(msg);

      try {
        let archivoB64 = null;
        if (newData.archivo) {
          archivoB64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
            reader.readAsDataURL(newData.archivo);
          });
        }

        let extracted = {
          Nombres: null, Nombre: null, Apellidos: null, cedula: null,
          genero: null, fecha: null, hora: null, hc: null, tipo_ingreso: null,
          cie10: null, diagnostico: null, cie10asociado: null, diagnosticoasoiado: null,
          hallazgo: null, cuadro: null, resumen: null, numero_poliza: null,
          procedimiento: null,
        };

        if (newData.archivo && newData.archivo.type === "application/pdf") {
          try {
            const pdfText = await extractTextFromPDF(newData.archivo);
            const parsed = parseMedicalFields(pdfText);
            extracted = { ...extracted, ...parsed };
          } catch (ex) { console.warn("PDF.js chat error:", ex.message); }
        }

        // Fallback: usar datos del chat si el PDF no los tiene
        if (!extracted.numero_poliza && newData.poliza) extracted.numero_poliza = newData.poliza;
        if (!extracted.cedula && newData.cedula) extracted.cedula = newData.cedula;

        const chatPayload = {
          Nombres:                  extracted.Nombres,
          Nombre:                   extracted.Nombre,
          Apellidos:                extracted.Apellidos,
          cedula:                   extracted.cedula,
          genero:                   extracted.genero,
          fecha:                    extracted.fecha,
          hora:                     extracted.hora,
          hc:                       extracted.hc,
          tipo_ingreso:             extracted.tipo_ingreso,
          cie10:                    extracted.cie10,
          diagnostico:              extracted.diagnostico,
          cie10asociado:            extracted.cie10asociado,
          diagnosticoasoiado:       extracted.diagnosticoasoiado,
          hallazgo:                 extracted.hallazgo,
          cuadro:                   extracted.cuadro,
          resumen:                  extracted.resumen,
          numero_poliza:            extracted.numero_poliza,
          // ── CAMPO NUEVO ──
          Procedimiento:            extracted.procedimiento || "",
          // ─────────────────
          estado_poliza:            "",
          titular:                  "",
          cobertura_honorarios:     null,
          deducible:                null,
          aseguradora:              "",
          fecha_inicio:             "",
          fecha_fin:                "",
          emergencia:               null,
          uci:                      null,
          maternidad:               null,
          dias_hospitalizacion_max: null,
          cobertura_hospitalaria:   null,
          cobertura_quirurgica:     null,
          cobertura_anestesia:      null,
          copago:                   null,
          plan:                     "",
          parentesco:               "",
          enfermedades_preexistentes: null,
          requiere_preautorizacion: null,
          observaciones:            "",
          contacto_seguro:          "",
          documento_poliza:         null,
          documento: newData.archivo ? URL.createObjectURL(newData.archivo) : null,
        };

        await fetch("https://codeveloper.app.n8n.cloud/webhook-test/91157642-a960-43e4-bacb-b5f703394683", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(chatPayload),
        }).catch(err => console.warn("n8n error:", err.message));

      } catch (err) { console.warn("Error paso 8:", err.message); }

      setData(d => ({ ...d, step: 9 }));
      pushBot(getBotMessage(9, newData));
      return;
    }

    setData(d => ({ ...d, step: nextStep }));
    pushBot(msg);
  }

  async function handleSend() {
    const val = inputVal.trim();
    const { step } = data;

    if (step === 2 || step === 6 || step === 7 || step === 8 || step === 9) return;
    if (!val) { triggerShake(); return; }

    let err = "";
    let newData = { ...data };

    if (step === 0) {
      if (val.split(" ").length < 2) { err = "Por favor ingresa tu nombre y apellido completo."; }
      else { newData.nombre = val; }
    }
    if (step === 1) {
      err = validateCedula(val);
      if (!err) newData.cedula = val;
    }
    if (step === 3) {
      err = validatePoliza(val);
      if (!err) newData.poliza = val;
    }
    if (step === 5) {
      if (val.length < 10) { err = "Por favor describe con un poco más de detalle lo que sientes."; }
      else { newData.sintoma = val; }
    }

    if (err) {
      pushUser(val);
      setInputVal("");
      await new Promise(r => setTimeout(r, 300));
      pushBot({ text: `⚠️ ${err}`, type: "warning" });
      triggerShake();
      return;
    }

    pushUser(val);
    setInputVal("");
    setData(newData);
    await advance(step + 1, newData);
  }

  async function handleChip(val) {
    const { step } = data;
    let newData = { ...data };

    if (step === 2) newData.aseguradora = val;
    if (step === 6) newData.procedimiento = val;

    pushUser(val);
    setData(newData);
    await advance(step + 1, newData);
  }

  async function handleFile(file) {
    if (!file) return;
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      pushBot({ text: "⚠️ Solo se aceptan archivos PDF, JPG o PNG.", type: "warning" });
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      pushBot({ text: "⚠️ El archivo no puede superar 20 MB.", type: "warning" });
      return;
    }
    const newData = { ...data, archivo: file };
    setData(newData);
    pushUser(`📎 ${file.name}`);
    await advance(8, newData);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  function resetChat() {
    setData(initialState());
    setMessages([]);
    setInputVal("");
    setTimeout(() => pushBot(getBotMessage(0, initialState())), 200);
  }

  const { step } = data;
  const showTextInput = ![2, 6, 7, 8, 9].includes(step);
  const showUpload = step === 7;
  const progressStep = Math.min(step, 8);

  return (
    <div style={{ fontFamily: "'Nunito','Segoe UI',sans-serif", background: "#F7FAFC", color: "#1A2B3C", minHeight: "100vh", overflowX: "hidden", width: "100%" }}>

      {/* ───────── NAVBAR ───────── */}
      <nav className="navbar">
        <div className="navbar-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, background: "#1E6FBF", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <HeartPulse size={19} color="#fff" />
            </div>
            <span style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 20, color: "#1A2B3C", letterSpacing: "-.01em" }}>
              MediSure <span style={{ color: "#1E6FBF" }}>AI</span>
            </span>
          </div>

          <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
            {["Producto", "Beneficios", "Cómo funciona", "Precios"].map(l => (
              <a key={l} href="#" className="nav-link">{l}</a>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-outline" style={{ padding: "10px 20px", borderRadius: 10, fontSize: 14 }}>Iniciar sesión</button>
            <button className="btn-primary" style={{ padding: "10px 22px", borderRadius: 10, fontSize: 14, display: "flex", alignItems: "center", gap: 7 }}>
              Demo gratuita <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </nav>

      {/* ───────── HERO ───────── */}
      <section className="hero-section">
        <div className="hero-inner">
          <div>
            <span className="section-label hero-text">Pre-autorizaciones médicas con IA</span>
            <h1 className="hero-text" style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: "clamp(36px,4vw,56px)", lineHeight: 1.1, color: "#0F1E2E", marginBottom: 22, letterSpacing: "-.02em" }}>
              Pre-autorizaciones<br />
              <span style={{ color: "#1E6FBF", fontStyle: "italic" }}>quirúrgicas</span><br />
              en minutos
            </h1>
            <p className="hero-sub" style={{ fontSize: 17, color: "#4A6880", lineHeight: 1.75, marginBottom: 36, maxWidth: 460 }}>
              Automatizamos el proceso de pre-autorización médica con inteligencia artificial, reduciendo tiempos de espera y mejorando la atención que los pacientes merecen.
            </p>
            <div className="hero-cta" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 44 }}>
              <button className="btn-primary" onClick={() => setPreAuthOpen(true)} style={{ padding: "14px 28px", borderRadius: 12, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                Pre-autorización Quirúrgica <ArrowRight size={16} />
              </button>
              <button className="btn-outline" style={{ padding: "14px 24px", borderRadius: 12, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                Ver video <ChevronDown size={16} />
              </button>
            </div>
            <div className="hero-cta" style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
              {[["HIPAA Compliant", "#0E9F6E"], ["ISO 27001", "#7C3AED"], ["NOM-024", "#B45309"]].map(([label, color]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <CheckCircle size={15} color={color} />
                  <span style={{ fontSize: 13, color: "#4A6880", fontWeight: 600 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: "relative" }} className="hero-img">
            <div className="grid-photos">
              <div className="photo-card" style={{ borderRadius: 22, overflow: "hidden" }}>
                <img src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=700&q=80" alt="Médico atendiendo paciente" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div className="photo-caption">Atención personalizada</div>
              </div>
              <div className="photo-card" style={{ borderRadius: 18, overflow: "hidden" }}>
                <img src="https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=500&q=80" alt="Equipos especializados" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div className="photo-caption">Equipos especializados</div>
              </div>
              <div className="photo-card" style={{ borderRadius: 18, overflow: "hidden" }}>
                <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=500&q=80" alt="Tecnología clínica" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div className="photo-caption">Tecnología clínica</div>
              </div>
            </div>

            <div className="float-card badge-approved" style={{ position: "absolute", bottom: 24, left: -28, backdropFilter: "blur(8px)", background: "rgba(236,253,245,.95)" }}>
              <div style={{ width: 36, height: 36, background: "#10B981", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <CheckCircle size={18} color="#fff" />
              </div>
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#065F46" }}>Pre-autorización aprobada</p>
                <p style={{ fontSize: 11, color: "#047857" }}>MED-2024-8821 · hace 2 min</p>
              </div>
            </div>

            <div className="badge-ai" style={{ position: "absolute", top: 16, right: -20, backdropFilter: "blur(8px)", background: "rgba(235,244,255,.95)" }}>
              <div style={{ width: 8, height: 8, background: "#1E6FBF", borderRadius: "50%", animation: "blink 1.8s ease infinite" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1E4079" }}>IA analizando</span>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── STATS BAR ───────── */}
      <section style={{ background: "#1E6FBF", padding: "42px 5%" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          {[["2.4 min", "Tiempo promedio de autorización"], ["98.7 %", "Precisión clínica de la IA"], ["60 %", "Reducción en costos admin."], ["1.2 M+", "Solicitudes procesadas"]].map(([val, label]) => (
            <div key={val} style={{ textAlign: "center", padding: "16px 0" }}>
              <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 34, color: "#fff", letterSpacing: "-.02em", lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,.72)", marginTop: 6, fontWeight: 600 }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── BENEFITS ───────── */}
      <section id="beneficios" style={{ padding: "84px 5%", background: "#F7FAFC" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <span className="section-label">Por qué MediSure AI</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: "clamp(28px,3vw,42px)", color: "#0F1E2E", lineHeight: 1.15, marginBottom: 14, letterSpacing: "-.02em" }}>
              Diseñado para equipos<br />
              <span style={{ color: "#1E6FBF", fontStyle: "italic" }}>médicos y aseguradoras</span>
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18 }}>
            {BENEFITS.map(b => (
              <div key={b.title} className="benefit-card">
                <div style={{ width: 48, height: 48, background: b.bg, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                  <b.icon size={24} color={b.color} />
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: "#0F1E2E", marginBottom: 9 }}>{b.title}</h3>
                <p style={{ fontSize: 14, color: "#4A6880", lineHeight: 1.7 }}>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── HOW IT WORKS ───────── */}
      <section id="como-funciona" style={{ padding: "80px 5%", background: "#EBF4FF" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <span className="section-label">Proceso simple</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: "clamp(28px,3vw,42px)", color: "#0F1E2E", lineHeight: 1.15, letterSpacing: "-.02em" }}>
              Así funciona <span style={{ color: "#1E6FBF", fontStyle: "italic" }}>MediSure AI</span>
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, position: "relative" }}>
            <div style={{ position: "absolute", top: 56, left: "20%", right: "20%", height: 2, background: "linear-gradient(90deg,#B3D0EE,#C2D9F0,#B3D0EE)", borderRadius: 2, zIndex: 0 }} />
            {STEPS.map(s => (
              <div key={s.num} className="step-card" style={{ zIndex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                  <div style={{ width: 52, height: 52, background: s.color + "18", border: `2px solid ${s.color}30`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <s.icon size={24} color={s.color} />
                  </div>
                  <span style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 38, color: "#C2D9F0", lineHeight: 1 }}>{s.num}</span>
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: "#0F1E2E", marginBottom: 10 }}>{s.title}</h3>
                <p style={{ fontSize: 14, color: "#4A6880", lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── TESTIMONIALS ───────── */}
      <section style={{ padding: "80px 5%", background: "#F7FAFC" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <span className="section-label">Testimonios</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: "clamp(26px,3vw,40px)", color: "#0F1E2E", lineHeight: 1.15, letterSpacing: "-.02em" }}>
              Profesionales que ya<br />
              <span style={{ color: "#1E6FBF", fontStyle: "italic" }}>transformaron su práctica</span>
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18 }}>
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="testimonial-card">
                <Quote size={28} color="#C2D9F0" style={{ marginBottom: 14 }} />
                <p style={{ fontSize: 14.5, color: "#2C4A66", lineHeight: 1.75, marginBottom: 22, fontStyle: "italic" }}>"{t.text}"</p>
                <hr className="divider" style={{ marginBottom: 18 }} />
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div className="avatar" style={{ background: "#EBF4FF", color: "#1E6FBF" }}>{t.avatar}</div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 14, color: "#0F1E2E" }}>{t.name}</p>
                    <p style={{ fontSize: 12, color: "#8AAAC0" }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section style={{ padding: "80px 5%", background: "#EBF4FF" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", textAlign: "center" }}>
          <div style={{ background: "#fff", border: "1.5px solid #C2D9F0", borderRadius: 28, padding: "56px 48px", position: "relative", overflow: "hidden" }}>
            <span className="section-label">Comienza hoy</span>
            <h2 style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: "clamp(26px,3vw,38px)", color: "#0F1E2E", marginBottom: 16, lineHeight: 1.2, letterSpacing: "-.02em" }}>
              Tu equipo merece enfocarse<br />
              <span style={{ color: "#1E6FBF", fontStyle: "italic" }}>en el paciente</span>, no en el papeleo
            </h2>
            <p style={{ fontSize: 16, color: "#4A6880", marginBottom: 36, lineHeight: 1.7, maxWidth: 500, margin: "0 auto 36px" }}>
              Demo personalizada de 30 minutos. Sin tarjeta de crédito. Implementación en 2 semanas.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
              <button className="btn-primary" onClick={() => setPreAuthOpen(true)} style={{ padding: "14px 32px", borderRadius: 12, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                Pre-autorización Quirúrgica <ArrowRight size={16} />
              </button>
              <button className="btn-outline" onClick={() => setSeguimientoOpen(true)} style={{ padding: "14px 28px", borderRadius: 12, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                <Activity size={15} /> Seguimiento
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── FOOTER ───────── */}
      <footer style={{ background: "#0F1E2E", padding: "56px 5% 28px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 34, height: 34, background: "#1E6FBF", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <HeartPulse size={18} color="#fff" />
                </div>
                <span style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 20, color: "#E8F4FF" }}>MediSure <span style={{ color: "#60A5FA" }}>AI</span></span>
              </div>
              <p style={{ fontSize: 14, color: "#5B7A96", lineHeight: 1.75, maxWidth: 270, marginBottom: 20 }}>
                Automatizamos las pre-autorizaciones médicas con IA para aseguradoras de América Latina.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[[Phone, "contacto@medisure.ai"], [Mail, "+593 4 256 0400"], [MapPin, "Guayaquil · Quito · Cuenca"]].map(([Icon, text]) => (
                  <div key={text} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon size={14} color="#3B82F6" />
                    <span style={{ fontSize: 13, color: "#5B7A96" }}>{text}</span>
                  </div>
                ))}
              </div>
            </div>
            {[
              { title: "Producto", links: ["Características", "Integraciones", "Seguridad", "Precios", "API Docs"] },
              { title: "Empresa", links: ["Sobre nosotros", "Blog médico", "Carreras", "Prensa", "Contacto"] },
              { title: "Legal", links: ["Privacidad", "Términos de uso", "HIPAA Compliance", "NOM-024", "Cookies"] },
            ].map(col => (
              <div key={col.title}>
                <p className="footer-col-title">{col.title}</p>
                {col.links.map(l => (
                  <a key={l} href="#" className="footer-link">{l}</a>
                ))}
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1.5px solid rgba(255,255,255,.07)", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <p style={{ fontSize: 13, color: "#2C4A66" }}>© 2025 MediSure AI · Todos los derechos reservados</p>
            <div style={{ display: "flex", gap: 16 }}>
              {["HIPAA", "ISO 27001", "SOC 2"].map(b => (
                <span key={b} style={{ fontSize: 11, fontWeight: 700, color: "#3B82F6", background: "rgba(59,130,246,.1)", padding: "4px 10px", borderRadius: 6 }}>{b}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* ═══ CHATBOT FAB ═══ */}
      {!chatOpen && (
        <button className="btn-primary fab" onClick={() => setChatOpen(true)}>
          <Bot size={26} color="#fff" />
        </button>
      )}

      {/* ═══ CHATBOT PANEL ═══ */}
      {chatOpen && (
        <div className="chat-panel">

          <div className="chat-header">
            <div style={{ width: 40, height: 40, background: "#1E6FBF", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Brain size={20} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: 14, color: "#0F1E2E" }}>Asistente MediSure AI</p>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 7, height: 7, background: "#10B981", borderRadius: "50%", animation: "blink 2s ease infinite" }} />
                <p style={{ fontSize: 11, color: "#0E9F6E", fontWeight: 600 }}>En línea · Pre-autorización guiada</p>
              </div>
            </div>
            <button onClick={resetChat} title="Reiniciar" style={{ background: "#F0F4F8", border: "1.5px solid #E0EDF8", borderRadius: 8, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#4A6880", marginRight: 4 }}>
              <Activity size={14} />
            </button>
            <button onClick={() => setChatOpen(false)} style={{ background: "#F0F4F8", border: "1.5px solid #E0EDF8", borderRadius: 8, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#4A6880" }}>
              <X size={15} />
            </button>
          </div>

          <div className="step-bar">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`step-dot${i < progressStep ? " done" : i === progressStep ? " active" : ""}`} />
            ))}
          </div>
          <div className="step-label">
            {step <= 3 ? "Datos del paciente" :
              step === 4 ? "Verificando..." :
                step === 5 ? "Síntoma" :
                  step === 6 ? "Procedimiento" :
                    step === 7 ? "Documentos" :
                      step === 8 ? "Analizando" : "Resultado"}
          </div>

          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 8 }}>
                {m.role === "ai" && (
                  <div style={{ width: 28, height: 28, background: "#1E6FBF", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginBottom: 2 }}>
                    <Brain size={14} color="#fff" />
                  </div>
                )}
                <div>
                  <div className={`${m.role === "ai" ? "chat-bubble-ai" : "chat-bubble-user"}${m.type ? ` ${m.type}` : ""}`}>
                    {m.text}

                    {m.verify && (
                      <div className="verify-card">
                        <div className="verify-row"><span className="verify-key">Nombre</span><span className="verify-val">{data.nombre}</span></div>
                        <div className="verify-row"><span className="verify-key">Cédula</span><span className="verify-val">{data.cedula}</span></div>
                        <div className="verify-row"><span className="verify-key">Aseguradora</span><span className="verify-val">{data.aseguradora}</span></div>
                        <div className="verify-row"><span className="verify-key">N.° Póliza</span><span className="verify-val">{data.poliza}</span></div>
                        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
                          <CheckCircle size={13} color="#10B981" />
                          <span style={{ fontSize: 12, color: "#065F46", fontWeight: 700 }}>Póliza activa y vigente</span>
                        </div>
                      </div>
                    )}

                    {m.chips && (
                      <div className="chips-row">
                        {m.chips.map(c => (
                          <button key={c} className="chip" onClick={() => handleChip(c)}>{c}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
                <div style={{ width: 28, height: 28, background: "#1E6FBF", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Brain size={14} color="#fff" />
                </div>
                <div className="chat-bubble-ai" style={{ padding: "14px 18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {showUpload && !loading && (
            data.archivo ? (
              <div className="file-preview">
                <FileText size={15} color="#1E6FBF" />
                <span style={{ flex: 1, fontSize: 12.5, color: "#1E4079", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{data.archivo.name}</span>
                <button onClick={() => setData(d => ({ ...d, archivo: null }))} style={{ background: "none", border: "none", cursor: "pointer", color: "#8AAAC0" }}><X size={14} /></button>
                <button className="btn-primary" onClick={() => handleFile(data.archivo)} style={{ padding: "6px 14px", borderRadius: 8, fontSize: 12.5, display: "flex", alignItems: "center", gap: 5 }}>
                  Enviar <Send size={12} />
                </button>
              </div>
            ) : (
              <div
                className={`upload-dropzone${dragOver ? " drag" : ""}`}
                style={{ margin: "0 12px 8px" }}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={18} color="#1E6FBF" style={{ marginBottom: 4 }} />
                <p style={{ fontSize: 12, color: "#1E6FBF", fontWeight: 700 }}>Arrastra tu PDF o <span style={{ textDecoration: "underline" }}>haz clic para subir</span></p>
                <p style={{ fontSize: 11, color: "#8AAAC0", marginTop: 3 }}>PDF, JPG o PNG · máx. 20 MB</p>
                <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.png" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
              </div>
            )
          )}

          {showTextInput && step !== 9 && (
            <div className="chat-input-row">
              <textarea
                ref={inputRef}
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={handleKey}
                placeholder={
                  step === 0 ? "Tu nombre completo..." :
                    step === 1 ? "Tu número de cédula (10 dígitos)..." :
                      step === 3 ? "Número de póliza..." :
                        step === 5 ? "Describe tu síntoma o motivo de consulta..." :
                          "Escribe aquí..."
                }
                rows={step === 5 ? 3 : 2}
                className={`chat-textarea${shakeInput ? " shake" : ""}`}
                disabled={loading}
              />
              <button onClick={handleSend} disabled={loading || !inputVal.trim()} className="btn-primary" style={{ padding: "11px 14px", borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {loading ? <Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> : <Send size={17} />}
              </button>
            </div>
          )}

          {step === 9 && (
            <div style={{ padding: "10px 12px 14px", borderTop: "1.5px solid #E8F0F8", background: "#fff" }}>
              <button onClick={resetChat} className="btn-primary" style={{ width: "100%", padding: "11px", borderRadius: 11, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                Nueva solicitud <ArrowRight size={15} />
              </button>
            </div>
          )}

        </div>
      )}

      {/* ═══ MODAL PRE-AUTORIZACIÓN ═══ */}
      {preAuthOpen && <PreAuthModal onClose={() => setPreAuthOpen(false)} onOpenSeguimiento={(code) => { setActiveTrackingCode(code); setPreAuthOpen(false); setSeguimientoOpen(true); }} />}

      {/* ═══ MODAL SEGUIMIENTO ═══ */}
      {seguimientoOpen && <SeguimientoModal onClose={() => setSeguimientoOpen(false)} trackingCode={activeTrackingCode} />}

      <style>{`@keyframes slideUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }`}</style>

    </div>
  );
}