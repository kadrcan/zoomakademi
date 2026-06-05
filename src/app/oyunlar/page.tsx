import React from "react";
import Link from "next/link";
import { prisma } from "../../lib/db";
import { Calendar, Clock, Video, Film, Armchair, ArrowRight } from "lucide-react";
import styles from "../page.module.css"; // Reuse card layouts from homepage
import siteConfig from "../../config/siteConfig.json";

export const revalidate = 0; // Disable caching

function formatTurkishDate(dateVal: Date) {
  return new Date(dateVal).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default async function ShowsPage() {
  const shows = await prisma.show.findMany({
    orderBy: { date: "desc" },
  });

  // Group shows by status
  const activeShows = shows.filter(s => s.status === "ACTIVE");
  const upcomingShows = shows.filter(s => s.status === "UPCOMING");
  const archivedShows = shows.filter(s => s.status === "ARCHIVED");

  return (
    <div className="container animateFade" style={{ padding: "4rem 2rem 6rem" }}>
      <div style={{ textAlign: "center", marginBottom: "4rem" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: "1rem" }}>
          Tiyatro <span className="primaryGlowText">Repertuarımız</span>
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto" }}>
          Aktif vizyondaki oyunlarımız, yakında başlayacak gösterilerimiz ve geçmişte sahnelenmiş arşiv kayıtlarımız.
        </p>
      </div>

      {/* 1. Active & Upcoming Shows */}
      <div style={{ marginBottom: "5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem", marginBottom: "2rem" }}>
          <Film size={20} color="var(--primary)" />
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Vizyondakiler & Yakında Sahnelenecekler</h2>
        </div>

        {activeShows.length === 0 && upcomingShows.length === 0 ? (
          <div className="glassCard" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
            <p>Gösterimde aktif oyun bulunmamaktadır.</p>
          </div>
        ) : (
          <div className={styles.showsGrid}>
            {[...activeShows, ...upcomingShows].map((show) => {
              const isActive = show.status === "ACTIVE";
              return (
                <div key={show.id} className={`glassCard ${styles.showCard}`}>
                  <div className={styles.posterWrapper}>
                    <div className={styles.posterPlaceholder}>
                      <Video size={48} />
                    </div>
                    <span className={`${styles.statusBadge} ${isActive ? styles.statusActive : styles.statusUpcoming}`}>
                      {isActive ? "Canlı Vizyon" : "Yakında"}
                    </span>
                  </div>
                  <div className={styles.cardBody}>
                    <h3 className={styles.showTitle}>{show.title}</h3>
                    <p className={styles.showDesc}>{show.description}</p>
                    <div className={styles.cardMeta}>
                      <div className={styles.metaItem}>
                        <Calendar size={14} color="var(--primary)" />
                        <span>{formatTurkishDate(show.date)}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <Clock size={14} color="var(--primary)" />
                        <span>{show.durationMinutes} Dakika</span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.cardFooter}>
                    <div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block" }}>Bilet Fiyatı</span>
                      <span className={styles.price}>{show.basePrice} {siteConfig.booking.currency}</span>
                    </div>
                    <Link href={`/oyunlar/${show.id}`} className="btnPrimary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.9rem" }}>
                      Koltuk Seç & Bilet Al
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Archived Shows */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem", marginBottom: "2rem" }}>
          <Video size={20} color="var(--text-muted)" />
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-muted)" }}>Geçmiş Oyunlar (Arşiv)</h2>
        </div>

        {archivedShows.length === 0 ? (
          <div className="glassCard" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
            <p>Arşivde kayıtlı oyun bulunmamaktadır.</p>
          </div>
        ) : (
          <div className={styles.showsGrid}>
            {archivedShows.map((show) => (
              <div key={show.id} className={`glassCard ${styles.showCard}`} style={{ opacity: 0.75 }}>
                <div className={styles.posterWrapper}>
                  <div className={styles.posterPlaceholder}>
                    <Video size={48} />
                  </div>
                  <span className={styles.statusBadge} style={{ background: "rgba(255,255,255,0.1)", color: "var(--text-muted)" }}>
                    Arşiv
                  </span>
                </div>
                <div className={styles.cardBody}>
                  <h3 className={styles.showTitle} style={{ color: "var(--text-muted)" }}>{show.title}</h3>
                  <p className={styles.showDesc}>{show.description}</p>
                  <div className={styles.cardMeta}>
                    <div className={styles.metaItem}>
                      <Calendar size={14} />
                      <span>{formatTurkishDate(show.date)}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <Clock size={14} />
                      <span>{show.durationMinutes} Dakika</span>
                    </div>
                  </div>
                </div>
                <div className={styles.cardFooter} style={{ justifyContent: "center" }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                    Bu oyunun gösterimleri tamamlanmıştır.
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
