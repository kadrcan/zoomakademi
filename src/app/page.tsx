import React from "react";
import Link from "next/link";
import { prisma } from "../lib/db";
import styles from "./page.module.css";
import siteConfig from "../config/siteConfig.json";
import { 
  Calendar, 
  Clock, 
  Tv, 
  Users, 
  Sparkles, 
  Ticket, 
  ArrowRight, 
  Video, 
  Armchair,
  Code
} from "lucide-react";

// Format Turkish Dates
function formatTurkishDate(dateVal: Date) {
  return new Date(dateVal).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export const revalidate = 0; // Disable caching for dynamic content

export default async function HomePage() {
  // Fetch active and upcoming shows
  const shows = await prisma.show.findMany({
    where: {
      status: {
        in: ["ACTIVE", "UPCOMING"]
      }
    },
    orderBy: {
      date: "asc"
    }
  });

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* 1. Hero Section */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroContent}`}>
          <div className={`${styles.badge} animateFade`}>
            <Sparkles size={14} />
            <span>{siteConfig.branding.tagline}</span>
          </div>
          <h1 className={`${styles.heroTitle} animateSlideUp`}>
            Tiyatronun Dijital Evrimi:{" "}
            <span className="primaryGlowText">{siteConfig.branding.name}</span>
          </h1>
          <p className={`${styles.heroTagline} animateSlideUp`} style={{ animationDelay: "0.2s" }}>
            {siteConfig.branding.description} Fiziksel koltuk seçiminizi yapın ve canlı interaktif yayına anında bağlanın.
          </p>
          <div className={`${styles.heroActions} animateSlideUp`} style={{ animationDelay: "0.4s" }}>
            <Link href="/oyunlar" className="btnPrimary">
              Oyunları İncele
              <ArrowRight size={18} />
            </Link>
            <Link href="/bilet-sorgula" className="btnSecondary">
              <Ticket size={18} />
              Bilet Sorgula / Giriş Yap
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Active Shows Section */}
      <section className={`container ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Vizyondaki Oyunlar</h2>
            <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Şu an yayında veya yakında sahnelenecek canlı gösterilerimiz.</p>
          </div>
          <Link href="/oyunlar" className="btnSecondary" style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }}>
            Tüm Repertuar
            <ArrowRight size={16} />
          </Link>
        </div>

        {shows.length === 0 ? (
          <div className="glassCard" style={{ textAlign: "center", padding: "4rem 2rem", color: "var(--text-muted)" }}>
            <Video size={48} style={{ marginBottom: "1rem", opacity: 0.5, color: "var(--primary)" }} />
            <p>Şu anda gösterimde aktif oyun bulunmamaktadır.</p>
            <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>Daha sonra tekrar kontrol edebilir veya geçmiş oyunlarımıza göz atabilirsiniz.</p>
          </div>
        ) : (
          <div className={styles.showsGrid}>
            {shows.map((show) => {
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
                      Koltuk Seç & Al
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Platform Features */}
      <section style={{ background: "rgba(255, 255, 255, 0.01)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className={`container ${styles.section}`}>
          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <h2 className={styles.sectionTitle} style={{ display: "inline-block" }}>Neden Zoom Tiyatrosu?</h2>
            <p style={{ color: "var(--text-muted)", marginTop: "1rem" }}>Sanatı teknolojiyle birleştirerek tiyatro deneyimini yeniden tanımlıyoruz.</p>
          </div>
          
          <div className={styles.featuresGrid}>
            <div className={`glassCard ${styles.featureCard}`}>
              <div className={styles.iconWrapper}>
                <Tv size={28} />
              </div>
              <h3 style={{ fontSize: "1.2rem" }}>Evde Canlı Performans</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Kameranızı açın, oyuncularla göz teması kurun ve sahne enerjisini evinizin konforunda hissedin.
              </p>
            </div>

            <div className={`glassCard ${styles.featureCard}`}>
              <div className={styles.iconWrapper}>
                <Armchair size={28} />
              </div>
              <h3 style={{ fontSize: "1.2rem" }}>Dinamik Koltuk Haritası</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Dijital sahnenin koltuk haritasından yerinizi seçin. VIP veya standart oturum seçenekleriyle deneyiminizi özelleştirin.
              </p>
            </div>

            <div className={`glassCard ${styles.featureCard}`}>
              <div className={styles.iconWrapper}>
                <Code size={28} />
              </div>
              <h3 style={{ fontSize: "1.2rem" }}>Kolay Değiştirilebilir Altyapı</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Logo, renkler, fiyatlar ve tüm iletişim detayları merkezi bir konfigürasyondan saniyeler içinde güncellenir.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Call to Action (Application and Academy recruitment) */}
      <section className="container" style={{ padding: "5rem 2rem" }}>
        <div className={styles.ctaBanner}>
          <div className={styles.badge}>
            <Users size={14} />
            <span>Ekibimize Katılın</span>
          </div>
          <h2 className={styles.ctaTitle}>Sanatı Birlikte Dijitalleştirelim</h2>
          <p className={styles.ctaDesc}>
            Oyuncu olarak sahne almak, teknik ekibimizde canlı yayın yönetiminde rol oynamak ya da Dijital Oyunculuk Akademimize öğrenci olarak kaydolmak ister misiniz?
          </p>
          <div className={styles.ctaActions}>
            <Link href="/basvuru" className="btnAccent">
              Hemen Başvur
              <ArrowRight size={18} />
            </Link>
            <Link href="/ekip" className="btnSecondary">
              Kadroya Göz At
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
