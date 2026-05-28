import { useNavigate } from "react-router-dom";
import { AlertCircle, Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchActiveRequirements, Requirement } from "@/lib/requirementsService";

const Requirements = () => {
  const navigate = useNavigate();
  const { data: requirements = [], isLoading } = useQuery<Requirement[]>({
    queryKey: ["requirements_active"],
    queryFn: fetchActiveRequirements,
  });

  return (
    <div className="pt-24 min-h-screen bg-[#f4f4f4]">

      {/* ── Main Card ── */}
      <div style={{
        maxWidth: "900px",
        margin: "30px auto",
        background: "#fff",
        border: "1px solid #ddd",
        borderRadius: "6px",
        overflow: "hidden",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        padding: "0 0 20px",
      }}>

        {/* Heading */}
        <div style={{
          padding: "20px 24px 14px",
          fontSize: "1.4rem",
          fontWeight: 800,
          color: "#1a237e",
          borderBottom: "2px solid #e0e0e0",
        }}>
          મહિલા ગ્રામ વિદ્યાપીઠ નારદીપુર ભરતી પ્રક્રિયા
        </div>

        {/* Loading */}
        {isLoading && (
          <div style={{ padding: "40px", textAlign: "center", color: "#888" }}>
            લોડ થઈ રહ્યું છે...
          </div>
        )}

        {/* Empty */}
        {!isLoading && requirements.length === 0 && (
          <div style={{ padding: "48px 24px", textAlign: "center", color: "#888" }}>
            <AlertCircle style={{ width: 40, height: 40, margin: "0 auto 12px", display: "block" }} />
            હાલમાં કોઈ ભરતી ઉપલબ્ધ નથી.
          </div>
        )}

        {/* Table */}
        {!isLoading && requirements.length > 0 && (
          <div style={{ overflowX: "auto", padding: "0 16px" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.92rem",
              marginTop: "16px",
            }}>
              
              <tbody>
                {requirements.map((req: Requirement, i: number) => (
                  <tr key={req.id} style={{ background: i % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                    <td style={{ padding: "10px 14px", borderBottom: "1px solid #e8e8e8", color: "#555", width: "40px" }}>
                      {i + 1}
                    </td>
                    <td style={{ padding: "10px 14px", borderBottom: "1px solid #e8e8e8" }}>
                      <span style={{ fontWeight: 600, color: "#1a237e" }}>{req.title}</span>
                      {req.description && (
                        <div style={{ fontSize: "0.8rem", color: "#777", marginTop: "3px" }}>
                          {req.description.slice(0, 100)}{req.description.length > 100 ? "…" : ""}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "10px 14px", borderBottom: "1px solid #e8e8e8", textAlign: "right", whiteSpace: "nowrap" as const }}>
                      {req.documentUrl ? (
                        <a
                          href={req.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#cc0000", fontWeight: 700, textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.88rem" }}
                        >
                          <Download size={13} /> અહીં ક્લિક કરો
                        </a>
                      ) : (
                        <span style={{ color: "#aaa", fontSize: "0.82rem" }}>ઉપલબ્ધ નથી</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Back Button */}
        <div style={{ padding: "20px 16px 4px" }}>
          <button
            onClick={() => navigate(-1)}
            style={{ background: "#8B0000", color: "#fff", border: "none", padding: "9px 28px", fontSize: "0.95rem", fontWeight: 600, borderRadius: "4px", cursor: "pointer" }}
          >
            ← પાછળ
          </button>
        </div>

      </div>
    </div>
  );
};

export default Requirements;
