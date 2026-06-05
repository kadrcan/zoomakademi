"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Ticket, Search, Play, ArrowLeft, Calendar, User, Armchair, Video, AlertTriangle } from "lucide-react";
import styles from "./page.module.css";
import { verifyTicket } from "../actions";

interface VerifiedTicket {
  id: string;
  ticketCode: string;
  customerName: string;
  seatNumbers: string;
  purchasedAt: Date;
}

interface VerifiedShow {
  id: string;
  title: string;
  date: string;
  zoomMeetingLink: string;
  status: string;
}

export default function TicketInquiryPage() {
  const [ticketCode, setTicketCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Results
  const [verifiedTicket, setVerifiedTicket] = useState<VerifiedTicket | null>(null);
  const [verifiedShow, setVerifiedShow] = useState<VerifiedShow | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketCode) {
      setErrorMsg("Lütfen bilet kodunuzu girin.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setVerifiedTicket(null);
    setVerifiedShow(null);

    try {
      const response = await verifyTicket(ticketCode.trim().toUpperCase());

      if (response.success && response.ticket && response.show) {
        setVerifiedTicket(response.ticket as any);
        setVerifiedShow(response.show as any);
      } else {
        setErrorMsg(response.error || "Bilet bulunamadı.");
      }
    } catch (err) {
      setErrorMsg("Sorgulama sırasında bir ağ hatası oluştu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTurkishDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Determine if stream is currently open
  // If the show date is today/past, or is within 1 hour, enable the Zoom link
  const getStreamStatus = (showDateStr: string) => {
    const showTime = new Date(showDateStr).getTime();
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    
    if (verifiedShow?.status === "ARCHIVED") {
      return { status: "ARCHIVED", label: "Tamamlandı", class: "" };
    }
    
    if (now >= showTime - oneHour) {
      return { status: "LIVE", label: "Yayın Aktif", class: styles.statusDotLive };
    } else {
      return { status: "UPCOMING", label: "Yayın Bekleniyor", class: styles.statusDotUpcoming };
    }
  };

  const status = verifiedShow ? getStreamStatus(verifiedShow.date) : null;

  return (
    <div className="container animateFade" style={{ padding: "4rem 2rem 6rem" }}>
      <div className={styles.wrapper}>
        {/* Search State Form */}
        {!verifiedTicket ? (
          <div className="glassCard styles.searchCard animateSlideUp">
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
              <div 
                style={{ 
                  width: "56px", 
                  height: "56px", 
                  borderRadius: "50%", 
                  background: "rgba(229, 9, 20, 0.08)", 
                  border: "1px solid rgba(229, 9, 20, 0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--primary)"
                }}
              >
                <Ticket size={24} />
              </div>
            </div>

            <h1 className={styles.title}>Bilet Sorgulama & Giriş</h1>
            <p className={styles.description}>
              Satın aldığınız bilet kodunu girerek Zoom toplantı bağlantısına ulaşabilir ve oyun saatinde yayına katılabilirsiniz.
            </p>

            <form onSubmit={handleSearch}>
              <div className={styles.inputWrapper}>
                <label className={styles.label}>Bilet Referans Kodu *</label>
                <input
                  type="text"
                  maxLength={20}
                  className={styles.input}
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value)}
                  placeholder="ZT-HAMLET-XXXX"
                  required
                />
              </div>

              {errorMsg && <p className={styles.errorText}>{errorMsg}</p>}

              <button type="submit" className="btnPrimary" style={{ width: "100%", justifyContent: "center" }} disabled={isSubmitting}>
                {isSubmitting ? "Sorgulanıyor..." : "Bilet Sorgula"}
                <Search size={18} />
              </button>
            </form>
          </div>
        ) : (
          /* Result Details Card */
          <div className={`glassCard ${styles.ticketInfoCard} animateSlideUp`}>
            <div className={styles.ticketHeader}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Play size={18} fill="var(--primary)" color="var(--primary)" />
                <span style={{ fontWeight: 700, fontSize: "1.1rem" }}>Bilet Detayı</span>
              </div>
              <span className="badge" style={{ fontSize: "0.75rem", fontFamily: "monospace" }}>
                {verifiedTicket.ticketCode}
              </span>
            </div>

            <div className={styles.ticketDetailsGrid}>
              <div>
                <div className={styles.ticketDetailLabel}>Oyun Adı</div>
                <div className={styles.ticketDetailValue}>{verifiedShow?.title}</div>
              </div>
              <div>
                <div className={styles.ticketDetailLabel}>Oyun Tarihi</div>
                <div className={styles.ticketDetailValue} style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <Calendar size={14} color="var(--primary)" />
                  <span>{verifiedShow ? formatTurkishDate(verifiedShow.date) : ""}</span>
                </div>
              </div>
              <div>
                <div className={styles.ticketDetailLabel}>Bilet Sahibi</div>
                <div className={styles.ticketDetailValue} style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <User size={14} />
                  <span>{verifiedTicket.customerName}</span>
                </div>
              </div>
              <div>
                <div className={styles.ticketDetailLabel}>Seçilen Koltuklar</div>
                <div className={styles.ticketDetailValue} style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <Armchair size={14} color="var(--primary)" />
                  <span style={{ color: "var(--primary)" }}>{verifiedTicket.seatNumbers}</span>
                </div>
              </div>
            </div>

            {/* Broadcast status and Zoom join box */}
            <div className={styles.streamStatusBox}>
              <div className={styles.statusIndicator}>
                <div className={`${styles.statusDot} ${status?.class}`} />
                <span>Yayın Durumu: <strong>{status?.label}</strong></span>
              </div>

              {status?.status === "LIVE" ? (
                <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <a 
                    href={verifiedShow?.zoomMeetingLink} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btnAccent" 
                    style={{ width: "100%", justifyContent: "center" }}
                  >
                    <Video size={18} />
                    Canlı Yayına Katıl (Zoom)
                  </a>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center" }}>
                    Tıkladıktan sonra Zoom uygulaması açılacaktır. Lütfen oyun süresince kameranızı açmayı unutmayın!
                  </p>
                </div>
              ) : status?.status === "UPCOMING" ? (
                <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <button 
                    className="btnPrimary" 
                    style={{ width: "100%", justifyContent: "center", background: "#3A3A40", color: "#8E8E9F", cursor: "not-allowed", boxShadow: "none" }}
                    disabled
                  >
                    <Video size={18} />
                    Canlı Yayın Bekleniyor
                  </button>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35rem" }}>
                    <AlertTriangle size={14} color="var(--accent)" />
                    Girişler oyun saatinden 1 saat önce açılacaktır.
                  </p>
                </div>
              ) : (
                <div style={{ width: "100%", color: "var(--text-muted)", fontSize: "0.85rem", textAlign: "center" }}>
                  Bu oyunun gösterimi tamamlanmıştır. Arşiv kayıtları için akademimiz ile iletişime geçebilirsiniz.
                </div>
              )}
            </div>

            <div style={{ marginTop: "2rem", display: "flex", justifyContent: "flex-start" }}>
              <button 
                onClick={() => {
                  setVerifiedTicket(null);
                  setVerifiedShow(null);
                  setTicketCode("");
                }} 
                className="btnSecondary"
                style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}
              >
                <ArrowLeft size={16} /> Farklı Bilet Sorgula
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
