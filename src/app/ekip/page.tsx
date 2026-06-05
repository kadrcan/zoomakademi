import React from "react";
import { prisma } from "../../lib/db";
import { User, Film, Monitor, GraduationCap } from "lucide-react";

export const revalidate = 0; // Disable cache for updates

// Map technical role identifier to display text and icons
const roleConfig: Record<string, { label: string; icon: React.ReactNode; order: number }> = {
  DIRECTOR: { label: "Yönetmenler", icon: <Film size={20} color="var(--primary)" />, order: 1 },
  ACTOR: { label: "Oyuncular", icon: <User size={20} color="var(--primary)" />, order: 2 },
  TECHNICIAN: { label: "Teknik Ekip & Canlı Yayın Yönetimi", icon: <Monitor size={20} color="var(--primary)" />, order: 3 },
  ACADEMY_TEACHER: { label: "Akademi Eğitmenleri", icon: <GraduationCap size={20} color="var(--primary)" />, order: 4 },
};

export default async function TeamPage() {
  // Fetch all team members
  const members = await prisma.teamMember.findMany();

  // Group members by role
  const groupedMembers: Record<string, typeof members> = {};
  members.forEach((member) => {
    if (!groupedMembers[member.role]) {
      groupedMembers[member.role] = [];
    }
    groupedMembers[member.role].push(member);
  });

  // Sort roles according to config order
  const sortedRoles = Object.keys(groupedMembers).sort((a, b) => {
    const orderA = roleConfig[a]?.order ?? 99;
    const orderB = roleConfig[b]?.order ?? 99;
    return orderA - orderB;
  });

  return (
    <div className="container animateFade" style={{ padding: "4rem 2rem 6rem" }}>
      <div style={{ textAlign: "center", marginBottom: "4rem" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: "1rem" }}>
          Kadro & <span className="primaryGlowText">Ekibimiz</span>
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto" }}>
          Dijital sahnemizin arkasındaki yaratıcı yönetmenler, yetenekli oyuncular ve yayını sorunsuz hale getiren teknik ekibimiz.
        </p>
      </div>

      {members.length === 0 ? (
        <div className="glassCard" style={{ textAlign: "center", padding: "4rem 2rem", color: "var(--text-muted)" }}>
          <User size={48} style={{ marginBottom: "1rem", opacity: 0.5, color: "var(--primary)" }} />
          <p>Kadro listesi bulunmamaktadır.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "4rem" }}>
          {sortedRoles.map((roleKey) => {
            const roleDetails = roleConfig[roleKey] || { label: roleKey, icon: <User size={20} />, order: 99 };
            const roleMembers = groupedMembers[roleKey];

            return (
              <div key={roleKey} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.75rem" }}>
                  {roleDetails.icon}
                  <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>{roleDetails.label}</h2>
                </div>

                <div 
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                    gap: "2rem",
                  }}
                >
                  {roleMembers.map((member) => (
                    <div key={member.id} className="glassCard" style={{ display: "flex", flexDirection: "column", gap: "1.25rem", height: "100%", padding: "1.5rem" }}>
                      <div 
                        style={{
                          aspectRatio: "1/1",
                          borderRadius: "12px",
                          overflow: "hidden",
                          background: "linear-gradient(135deg, #1f1f23 0%, #0d0d0f 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "rgba(255, 255, 255, 0.15)",
                          border: "1px solid var(--border)"
                        }}
                      >
                        {/* Placeholder icon since images don't exist yet */}
                        <User size={64} style={{ opacity: 0.5 }} />
                      </div>
                      
                      <div>
                        <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.25rem" }}>{member.name}</h3>
                        <span style={{ fontSize: "0.8rem", color: "var(--primary)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                          {roleDetails.label.slice(0, -3) || roleDetails.label} {/* Simple singular label hack */}
                        </span>
                      </div>
                      
                      <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                        {member.bio}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
