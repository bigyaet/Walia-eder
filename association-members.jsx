import { useState, useMemo, useRef } from "react";

const initialMembers = [
  {
    id: 1,
    name: "Margaret Thompson",
    email: "margaret.thompson@email.com",
    idType: "Driver's License",
    idNumber: "DL-4821-TX",
    family: ["Robert Thompson", "Claire Thompson", "Jake Thompson"],
    phone: "+1 (555) 012-3456",
    address: "142 Elmwood Drive, Austin, TX 78701",
    payment: "Paid",
    receiptNumber: "RCP-2024-001",
    date: "2024-03-15",
    applicationFile: null,
    applicationFileName: "margaret_application.pdf",
    beneficiaryName: "Robert Thompson",
    beneficiaryPhone: "+1 (555) 012-9999",
    beneficiaryAddress: "142 Elmwood Drive, Austin, TX 78701",
    notes: "Annual dues",
  },
  {
    id: 2,
    name: "David Okafor",
    email: "d.okafor@gmail.com",
    idType: "Government ID",
    idNumber: "GOV-7734-NY",
    family: ["Linda Okafor"],
    phone: "+1 (555) 987-6543",
    address: "88 Park Avenue, New York, NY 10001",
    payment: "Pending",
    receiptNumber: "RCP-2024-002",
    date: "2024-03-20",
    applicationFile: null,
    applicationFileName: "",
    beneficiaryName: "Linda Okafor",
    beneficiaryPhone: "+1 (555) 987-0001",
    beneficiaryAddress: "88 Park Avenue, New York, NY 10001",
    notes: "",
  },
];

const PAYMENT_OPTIONS = ["Paid", "Pending", "Partial", "Waived"];
const ID_TYPES = ["Driver's License", "Government ID", "Passport", "State ID", "Other"];
const SECTIONS = [
  { key: "personal", label: "Personal Info", icon: "👤" },
  { key: "identity", label: "Identity", icon: "🪪" },
  { key: "payment", label: "Payment", icon: "💳" },
  { key: "family", label: "Family", icon: "👨‍👩‍👧" },
  { key: "beneficiary", label: "Beneficiary", icon: "🤝" },
  { key: "documents", label: "Documents", icon: "📄" },
];

function Badge({ status }) {
  const colors = {
    Paid: { bg: "#d1fae5", color: "#065f46", border: "#6ee7b7" },
    Pending: { bg: "#fef3c7", color: "#92400e", border: "#fcd34d" },
    Partial: { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd" },
    Waived: { bg: "#f3e8ff", color: "#6b21a8", border: "#c4b5fd" },
  };
  const s = colors[status] || colors.Pending;
  return (
    <span style={{
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 700,
      letterSpacing: 0.5, fontFamily: "'DM Mono', monospace",
    }}>{status}</span>
  );
}

const baseInp = {
  width: "100%", padding: "10px 14px", borderRadius: 10,
  border: "1.5px solid #e2e8f0", fontSize: 14,
  fontFamily: "'DM Sans', sans-serif", background: "#f8fafc",
  color: "#1e293b", outline: "none", boxSizing: "border-box",
};
const lbl = {
  fontSize: 11, fontWeight: 700, letterSpacing: 1, color: "#64748b",
  textTransform: "uppercase", marginBottom: 6, display: "block",
};
const errStyle = { fontSize: 11, color: "#ef4444", marginTop: 4 };

function SectionHeader({ icon, title }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 12, marginBottom: 16, borderBottom: "1.5px solid #f1f5f9" }}>
      <span style={{ fontSize: 18 }}>{icon}</span>
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{title}</span>
    </div>
  );
}

function DetailRow({ icon, label: lb, value }) {
  if (!value) return null;
  return (
    <div style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
      <span style={{ fontSize: 13, flexShrink: 0, marginTop: 2 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1 }}>{lb}</div>
        <div style={{ fontSize: 13, color: "#1e293b", marginTop: 1, lineHeight: 1.4 }}>{value}</div>
      </div>
    </div>
  );
}

function Modal({ member, onClose, onSave }) {
  const empty = {
    name: "", email: "", idType: "Driver's License", idNumber: "",
    family: [], phone: "", address: "",
    payment: "Pending", receiptNumber: "", date: new Date().toISOString().slice(0, 10),
    applicationFile: null, applicationFileName: "",
    beneficiaryName: "", beneficiaryPhone: "", beneficiaryAddress: "",
    notes: "",
  };
  const [form, setForm] = useState(
    member ? { ...empty, ...member, family: [...(member.family || [])] } : { ...empty }
  );
  const [familyInput, setFamilyInput] = useState("");
  const [errors, setErrors] = useState({});
  const [activeSection, setActiveSection] = useState("personal");
  const fileRef = useRef();

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.receiptNumber.trim()) e.receiptNumber = "Required";
    if (!form.date) e.date = "Required";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email";
    setErrors(e);
    if (Object.keys(e).length > 0) {
      if (e.name || e.email || e.phone) setActiveSection("personal");
      else if (e.receiptNumber || e.date) setActiveSection("payment");
    }
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => { if (validate()) onSave(form); };

  const addFamily = () => {
    const n = familyInput.trim();
    if (n && !form.family.includes(n)) { set("family", [...form.family, n]); setFamilyInput(""); }
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    set("applicationFileName", file.name);
    const reader = new FileReader();
    reader.onload = (ev) => set("applicationFile", ev.target.result);
    reader.readAsDataURL(file);
  };

  const sectionContent = {
    personal: (
      <div style={{ display: "grid", gap: 16 }}>
        <SectionHeader icon="👤" title="Personal Information" />
        <div>
          <label style={lbl}>Full Name *</label>
          <input style={{ ...baseInp, borderColor: errors.name ? "#ef4444" : "#e2e8f0" }}
            value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Jane Smith" />
          {errors.name && <div style={errStyle}>{errors.name}</div>}
        </div>
        <div>
          <label style={lbl}>Email Address</label>
          <input type="email" style={{ ...baseInp, borderColor: errors.email ? "#ef4444" : "#e2e8f0" }}
            value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="jane@example.com" />
          {errors.email && <div style={errStyle}>{errors.email}</div>}
        </div>
        <div>
          <label style={lbl}>Phone Number *</label>
          <input style={{ ...baseInp, borderColor: errors.phone ? "#ef4444" : "#e2e8f0" }}
            value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+1 (555) 000-0000" />
          {errors.phone && <div style={errStyle}>{errors.phone}</div>}
        </div>
        <div>
          <label style={lbl}>Home Address</label>
          <textarea style={{ ...baseInp, minHeight: 72, resize: "vertical" }}
            value={form.address} onChange={(e) => set("address", e.target.value)}
            placeholder="Street, City, State, ZIP" />
        </div>
        <div>
          <label style={lbl}>Notes</label>
          <textarea style={{ ...baseInp, minHeight: 60, resize: "vertical" }}
            value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Optional notes…" />
        </div>
      </div>
    ),

    identity: (
      <div style={{ display: "grid", gap: 16 }}>
        <SectionHeader icon="🪪" title="Identity Document" />
        <div>
          <label style={lbl}>ID Type</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {ID_TYPES.map((t) => (
              <button key={t} onClick={() => set("idType", t)} style={{
                padding: "8px 16px", borderRadius: 20, border: "2px solid",
                borderColor: form.idType === t ? "#0ea5e9" : "#e2e8f0",
                background: form.idType === t ? "#e0f2fe" : "#f8fafc",
                color: form.idType === t ? "#0369a1" : "#64748b",
                fontWeight: 700, fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}>{t}</button>
            ))}
          </div>
        </div>
        <div>
          <label style={lbl}>ID / License Number</label>
          <input style={baseInp} value={form.idNumber}
            onChange={(e) => set("idNumber", e.target.value)} placeholder="e.g. DL-1234-TX" />
        </div>
      </div>
    ),

    payment: (
      <div style={{ display: "grid", gap: 16 }}>
        <SectionHeader icon="💳" title="Payment Details" />
        <div>
          <label style={lbl}>Payment Status</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {PAYMENT_OPTIONS.map((opt) => (
              <button key={opt} onClick={() => set("payment", opt)} style={{
                padding: "9px 18px", borderRadius: 20, border: "2px solid",
                borderColor: form.payment === opt ? "#0ea5e9" : "#e2e8f0",
                background: form.payment === opt ? "#e0f2fe" : "#f8fafc",
                color: form.payment === opt ? "#0369a1" : "#64748b",
                fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}>{opt}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label style={lbl}>Receipt # *</label>
            <input style={{ ...baseInp, borderColor: errors.receiptNumber ? "#ef4444" : "#e2e8f0" }}
              value={form.receiptNumber} onChange={(e) => set("receiptNumber", e.target.value)} placeholder="RCP-2024-000" />
            {errors.receiptNumber && <div style={errStyle}>{errors.receiptNumber}</div>}
          </div>
          <div>
            <label style={lbl}>Date *</label>
            <input type="date" style={{ ...baseInp, borderColor: errors.date ? "#ef4444" : "#e2e8f0" }}
              value={form.date} onChange={(e) => set("date", e.target.value)} />
            {errors.date && <div style={errStyle}>{errors.date}</div>}
          </div>
        </div>
      </div>
    ),

    family: (
      <div style={{ display: "grid", gap: 16 }}>
        <SectionHeader icon="👨‍👩‍👧" title="Family Members" />
        <div>
          <label style={lbl}>Add Family Member</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input style={{ ...baseInp, flex: 1 }} value={familyInput}
              onChange={(e) => setFamilyInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addFamily()}
              placeholder="Full name, press Enter to add" />
            <button onClick={addFamily} style={{
              padding: "10px 18px", borderRadius: 10, border: "none",
              background: "#0ea5e9", color: "#fff", fontWeight: 700,
              cursor: "pointer", fontSize: 20, lineHeight: 1,
            }}>+</button>
          </div>
        </div>
        {form.family.length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {form.family.map((n) => (
              <span key={n} style={{
                background: "#f1f5f9", borderRadius: 20, padding: "7px 14px",
                fontSize: 13, color: "#334155", display: "flex", alignItems: "center", gap: 7,
                border: "1px solid #e2e8f0",
              }}>
                👤 {n}
                <span onClick={() => set("family", form.family.filter((x) => x !== n))}
                  style={{ cursor: "pointer", color: "#94a3b8", fontWeight: 700, fontSize: 15 }}>×</span>
              </span>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "28px", color: "#94a3b8", fontSize: 13, background: "#f8fafc", borderRadius: 12, border: "1.5px dashed #e2e8f0" }}>
            No family members added yet
          </div>
        )}
      </div>
    ),

    beneficiary: (
      <div style={{ display: "grid", gap: 16 }}>
        <SectionHeader icon="🤝" title="Beneficiary Contact" />
        <div>
          <label style={lbl}>Beneficiary Full Name</label>
          <input style={baseInp} value={form.beneficiaryName}
            onChange={(e) => set("beneficiaryName", e.target.value)} placeholder="e.g. John Smith" />
        </div>
        <div>
          <label style={lbl}>Beneficiary Phone</label>
          <input style={baseInp} value={form.beneficiaryPhone}
            onChange={(e) => set("beneficiaryPhone", e.target.value)} placeholder="+1 (555) 000-0000" />
        </div>
        <div>
          <label style={lbl}>Beneficiary Address</label>
          <textarea style={{ ...baseInp, minHeight: 80, resize: "vertical" }}
            value={form.beneficiaryAddress} onChange={(e) => set("beneficiaryAddress", e.target.value)}
            placeholder="Street, City, State, ZIP" />
        </div>
      </div>
    ),

    documents: (
      <div style={{ display: "grid", gap: 16 }}>
        <SectionHeader icon="📄" title="Paper Application" />
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          onChange={handleFile} style={{ display: "none" }} />
        <div
          onClick={() => fileRef.current.click()}
          style={{
            border: "2px dashed #cbd5e1", borderRadius: 14, padding: "32px 20px",
            textAlign: "center", cursor: "pointer", background: "#f8fafc", transition: "all 0.2s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#0ea5e9"; e.currentTarget.style.background = "#f0f9ff"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.background = "#f8fafc"; }}
        >
          {form.applicationFileName ? (
            <>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
              <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 14 }}>{form.applicationFileName}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Click to replace</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 36, marginBottom: 8 }}>⬆️</div>
              <div style={{ fontWeight: 700, color: "#334155", fontSize: 14 }}>Click to upload application</div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>PDF, JPG, PNG, DOC supported</div>
            </>
          )}
        </div>
        {form.applicationFile && form.applicationFileName?.match(/\.(jpg|jpeg|png)$/i) && (
          <img src={form.applicationFile} alt="Preview"
            style={{ width: "100%", borderRadius: 10, border: "1.5px solid #e2e8f0", maxHeight: 200, objectFit: "cover" }} />
        )}
        {form.applicationFileName && (
          <button onClick={() => { set("applicationFile", null); set("applicationFileName", ""); }} style={{
            padding: "7px 14px", borderRadius: 8, border: "1px solid #fecaca",
            background: "#fff5f5", color: "#ef4444", fontSize: 12, fontWeight: 700,
            cursor: "pointer", width: "fit-content",
          }}>🗑 Remove file</button>
        )}
      </div>
    ),
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16,
    }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: "#fff", borderRadius: 24, width: "100%", maxWidth: 620,
        maxHeight: "92vh", display: "flex", flexDirection: "column",
        boxShadow: "0 30px 80px rgba(0,0,0,0.25)",
      }}>
        {/* Header */}
        <div style={{ padding: "24px 28px 0", flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#0f172a" }}>
              {member ? "Edit Member" : "New Member"}
            </h2>
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, color: "#94a3b8" }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 2, overflowX: "auto", paddingBottom: 1 }}>
            {SECTIONS.map((s) => (
              <button key={s.key} onClick={() => setActiveSection(s.key)} style={{
                padding: "8px 12px", borderRadius: "10px 10px 0 0", border: "none",
                background: activeSection === s.key ? "#f0f9ff" : "transparent",
                color: activeSection === s.key ? "#0369a1" : "#94a3b8",
                fontWeight: activeSection === s.key ? 700 : 500,
                fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                borderBottom: activeSection === s.key ? "2.5px solid #0ea5e9" : "2.5px solid transparent",
                whiteSpace: "nowrap", transition: "all 0.15s",
              }}>{s.icon} {s.label}</button>
            ))}
          </div>
          <div style={{ height: 1, background: "#e2e8f0" }} />
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "22px 28px" }}>
          {sectionContent[activeSection]}
        </div>

        <div style={{ padding: "16px 28px 24px", borderTop: "1px solid #f1f5f9", display: "flex", gap: 10, justifyContent: "flex-end", flexShrink: 0 }}>
          <button onClick={onClose} style={{
            padding: "11px 22px", borderRadius: 12, border: "1.5px solid #e2e8f0",
            background: "#fff", color: "#64748b", fontWeight: 700, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif", fontSize: 14,
          }}>Cancel</button>
          <button onClick={handleSubmit} style={{
            padding: "11px 28px", borderRadius: 12, border: "none",
            background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
            color: "#fff", fontWeight: 700, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif", fontSize: 14,
            boxShadow: "0 4px 15px rgba(99,102,241,0.35)",
          }}>{member ? "Save Changes" : "Add Member"}</button>
        </div>
      </div>
    </div>
  );
}

function MemberCard({ member, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{
      background: "#fff", borderRadius: 16, border: "1.5px solid #e2e8f0",
      overflow: "hidden", transition: "box-shadow 0.2s, transform 0.2s",
      boxShadow: expanded ? "0 10px 35px rgba(0,0,0,0.09)" : "0 2px 8px rgba(0,0,0,0.04)",
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(0,0,0,0.09)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = expanded ? "0 10px 35px rgba(0,0,0,0.09)" : "0 2px 8px rgba(0,0,0,0.04)"; }}
    >
      <div style={{ padding: "18px 22px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
        onClick={() => setExpanded((v) => !v)}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{
            width: 46, height: 46, borderRadius: "50%", flexShrink: 0,
            background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 800, fontSize: 18, fontFamily: "'Playfair Display', serif",
          }}>{member.name.charAt(0)}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a", fontFamily: "'DM Sans', sans-serif" }}>{member.name}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 3, display: "flex", gap: 12, flexWrap: "wrap" }}>
              {member.phone && <span>📞 {member.phone}</span>}
              {member.email && <span>✉️ {member.email}</span>}
              {member.idNumber && <span style={{ fontFamily: "'DM Mono', monospace" }}>🪪 {member.idNumber}</span>}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <Badge status={member.payment} />
          <span style={{ color: "#94a3b8", fontSize: 18, display: "inline-block", transition: "transform 0.2s", transform: expanded ? "rotate(180deg)" : "rotate(0)" }}>▾</span>
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop: "1px solid #f1f5f9", padding: "20px 22px" }} onClick={(e) => e.stopPropagation()}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 18 }}>
            <div style={{ display: "grid", gap: 13 }}>
              <DetailRow icon="🪪" label="ID Type" value={member.idType} />
              <DetailRow icon="🔢" label="ID Number" value={member.idNumber} />
              <DetailRow icon="🏠" label="Address" value={member.address} />
              <DetailRow icon="🧾" label="Receipt #" value={member.receiptNumber} />
              <DetailRow icon="📅" label="Date" value={member.date ? new Date(member.date + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : ""} />
              {member.notes && <DetailRow icon="📝" label="Notes" value={member.notes} />}
            </div>
            <div style={{ display: "grid", gap: 13 }}>
              <DetailRow icon="🤝" label="Beneficiary" value={member.beneficiaryName} />
              <DetailRow icon="📞" label="Ben. Phone" value={member.beneficiaryPhone} />
              <DetailRow icon="📍" label="Ben. Address" value={member.beneficiaryAddress} />
            </div>
          </div>

          {member.family?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                Family Members ({member.family.length})
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {member.family.map((n) => (
                  <span key={n} style={{ background: "#f1f5f9", borderRadius: 20, padding: "4px 12px", fontSize: 12, color: "#334155" }}>👤 {n}</span>
                ))}
              </div>
            </div>
          )}

          {member.applicationFileName && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Application Document</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f8fafc", borderRadius: 10, padding: "10px 14px", border: "1.5px solid #e2e8f0" }}>
                <span style={{ fontSize: 22 }}>📄</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{member.applicationFileName}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>Application on file</div>
                </div>
                {member.applicationFile && (
                  <a href={member.applicationFile} download={member.applicationFileName}
                    style={{ fontSize: 12, color: "#0ea5e9", fontWeight: 700, textDecoration: "none" }}>⬇ Download</a>
                )}
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 14, borderTop: "1px solid #f8fafc" }}>
            <button onClick={() => onEdit(member)} style={{
              padding: "8px 20px", borderRadius: 10, border: "1.5px solid #e2e8f0",
              background: "#fff", color: "#64748b", fontWeight: 700, cursor: "pointer",
              fontSize: 13, fontFamily: "'DM Sans', sans-serif",
            }}>✏️ Edit</button>
            <button onClick={() => onDelete(member.id)} style={{
              padding: "8px 20px", borderRadius: 10, border: "1.5px solid #fecaca",
              background: "#fff5f5", color: "#ef4444", fontWeight: 700, cursor: "pointer",
              fontSize: 13, fontFamily: "'DM Sans', sans-serif",
            }}>🗑 Remove</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [filterPayment, setFilterPayment] = useState("All");
  const [modal, setModal] = useState(null);
  const [nextId, setNextId] = useState(3);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return members.filter((m) => {
      const matchSearch = !q ||
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.phone?.includes(q) ||
        m.idNumber?.toLowerCase().includes(q) ||
        m.receiptNumber?.toLowerCase().includes(q) ||
        m.address?.toLowerCase().includes(q) ||
        m.beneficiaryName?.toLowerCase().includes(q) ||
        m.family?.some((f) => f.toLowerCase().includes(q));
      const matchPayment = filterPayment === "All" || m.payment === filterPayment;
      return matchSearch && matchPayment;
    });
  }, [members, search, filterPayment]);

  const stats = useMemo(() => ({
    total: members.length,
    paid: members.filter((m) => m.payment === "Paid").length,
    pending: members.filter((m) => m.payment === "Pending").length,
    families: members.reduce((acc, m) => acc + (m.family?.length || 0), 0),
  }), [members]);

  const handleSave = (form) => {
    if (modal && typeof modal === "object") {
      setMembers((ms) => ms.map((m) => m.id === modal.id ? { ...form, id: modal.id } : m));
    } else {
      setMembers((ms) => [...ms, { ...form, id: nextId }]);
      setNextId((n) => n + 1);
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    if (confirm("Remove this member?")) setMembers((ms) => ms.filter((m) => m.id !== id));
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@400;500;700&family=DM+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f0f4f8; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        input:focus, textarea:focus { outline: none; border-color: #0ea5e9 !important; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #f0f9ff 0%, #f8f4ff 100%)", fontFamily: "'DM Sans', sans-serif", paddingBottom: 60 }}>

        <div style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", padding: "32px 24px 28px", color: "#fff" }}>
          <div style={{ maxWidth: 760, margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#94a3b8", fontWeight: 700, marginBottom: 6 }}>Association Portal</div>
                <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, fontWeight: 800, lineHeight: 1.1 }}>Members Organizer</h1>
              </div>
              <button onClick={() => setModal("new")} style={{
                padding: "12px 24px", borderRadius: 14, border: "none",
                background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
                color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15,
                fontFamily: "'DM Sans', sans-serif", boxShadow: "0 4px 20px rgba(99,102,241,0.4)",
              }}>+ New Member</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginTop: 28 }}>
              {[
                { label: "Total Members", value: stats.total, color: "#38bdf8" },
                { label: "Paid", value: stats.paid, color: "#4ade80" },
                { label: "Pending", value: stats.pending, color: "#fbbf24" },
                { label: "Family Members", value: stats.families, color: "#c084fc" },
              ].map((s) => (
                <div key={s.label} style={{ background: "rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: s.color, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2, fontWeight: 600 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 760, margin: "0 auto", padding: "24px 24px 0" }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 220, position: "relative" }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "#94a3b8" }}>🔍</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, ID, phone, address, beneficiary…"
                style={{
                  width: "100%", padding: "12px 14px 12px 42px", borderRadius: 12,
                  border: "1.5px solid #e2e8f0", background: "#fff", fontSize: 14,
                  fontFamily: "'DM Sans', sans-serif", color: "#1e293b",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)", outline: "none",
                }} />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["All", ...PAYMENT_OPTIONS].map((opt) => (
                <button key={opt} onClick={() => setFilterPayment(opt)} style={{
                  padding: "10px 16px", borderRadius: 10, border: "1.5px solid",
                  borderColor: filterPayment === opt ? "#0ea5e9" : "#e2e8f0",
                  background: filterPayment === opt ? "#e0f2fe" : "#fff",
                  color: filterPayment === opt ? "#0369a1" : "#64748b",
                  fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                }}>{opt}</button>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 16, marginBottom: 16 }}>
            {filtered.length === members.length
              ? `Showing all ${members.length} members`
              : `Showing ${filtered.length} of ${members.length} members`}
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 24px", background: "#fff", borderRadius: 16, border: "1.5px dashed #e2e8f0" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
                <div style={{ fontWeight: 700, fontSize: 16, color: "#64748b" }}>No members found</div>
                <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>Try adjusting your search or filters</div>
              </div>
            ) : filtered.map((m) => (
              <MemberCard key={m.id} member={m} onEdit={(m) => setModal(m)} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      </div>

      {modal && (
        <Modal member={typeof modal === "object" ? modal : null} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </>
  );
}
