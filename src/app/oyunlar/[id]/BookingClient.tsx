"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Calendar, 
  Clock, 
  Armchair, 
  Check, 
  CreditCard, 
  ArrowRight, 
  Lock, 
  Ticket, 
  ArrowLeft, 
  Mail,
  Video
} from "lucide-react";
import styles from "./BookingClient.module.css";
import siteConfig from "../../../config/siteConfig.json";
import { bookTicket } from "../../actions";

interface ShowDetails {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  date: string;
  durationMinutes: number;
  basePrice: number;
  status: string;
  seatingLayout: string; // JSON string
}

interface BookingClientProps {
  show: ShowDetails;
  occupiedSeats: string[];
}

export default function BookingClient({ show, occupiedSeats }: BookingClientProps) {
  // Parse Seating Layout
  const layout = JSON.parse(show.seatingLayout) as {
    rows: number;
    cols: number;
    vipRows: number[];
    blockedSeats: string[];
  };

  const { rows, cols, vipRows, blockedSeats } = layout;

  // React State
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [step, setStep] = useState<"select" | "details" | "payment" | "success">("select");
  
  // Checkout Input States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [successCode, setSuccessCode] = useState("");

  // Helpers
  const getRowLetter = (rowIndex: number) => String.fromCharCode(65 + rowIndex);
  
  const isVipSeat = (rowIndex: number) => vipRows.includes(rowIndex + 1);
  
  const getSeatPrice = (seatName: string) => {
    const rowLetter = seatName[0];
    const rowIndex = rowLetter.charCodeAt(0) - 65;
    return isVipSeat(rowIndex) 
      ? show.basePrice * siteConfig.booking.vipRowMultiplier 
      : show.basePrice;
  };

  const totalPrice = selectedSeats.reduce((sum, seat) => sum + getSeatPrice(seat), 0);

  const handleSeatClick = (seatName: string) => {
    if (occupiedSeats.includes(seatName) || blockedSeats.includes(seatName)) return;

    setSelectedSeats(prev => 
      prev.includes(seatName) 
        ? prev.filter(s => s !== seatName) 
        : [...prev, seatName]
    );
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      setBookingError("Lütfen bilgilerinizi eksiksiz doldurun.");
      return;
    }
    setBookingError("");
    setStep("payment");
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvv) {
      setBookingError("Lütfen tüm kart bilgilerini doldurun.");
      return;
    }

    setIsSubmitting(true);
    setBookingError("");

    try {
      const result = await bookTicket({
        showId: show.id,
        customerName: name,
        customerEmail: email,
        seatNumbers: selectedSeats.join(", "),
        totalPrice: totalPrice
      });

      if (result.success && result.ticketCode) {
        setSuccessCode(result.ticketCode);
        setStep("success");
      } else {
        setBookingError(result.error || "Bilet işlemi sırasında bir hata oluştu.");
      }
    } catch (err) {
      setBookingError("Sunucu bağlantısı sırasında bir hata meydana geldi.");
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

  // Build the 2D Seat Chart Grid
  const renderSeatMap = () => {
    const seatRows = [];
    for (let r = 0; r < rows; r++) {
      const rowLetter = getRowLetter(r);
      const rowSeats = [];
      
      for (let c = 1; c <= cols; c++) {
        const seatName = `${rowLetter}${c}`;
        const isOccupied = occupiedSeats.includes(seatName);
        const isBlocked = blockedSeats.includes(seatName);
        const isSelected = selectedSeats.includes(seatName);
        const isVip = isVipSeat(r);

        let seatClass = styles.seat;
        if (isOccupied) seatClass = `${styles.seat} ${styles.seatOccupied}`;
        else if (isBlocked) seatClass = `${styles.seat} ${styles.seatBlocked}`;
        else if (isSelected) seatClass = `${styles.seat} ${styles.seatSelected}`;
        else if (isVip) seatClass = `${styles.seat} ${styles.seatVip}`;

        rowSeats.push(
          <div 
            key={seatName} 
            className={seatClass}
            onClick={() => handleSeatClick(seatName)}
            title={`${seatName} (${isVip ? 'VIP' : 'Standart'}) - ${isOccupied ? 'Dolu' : isBlocked ? 'Bloke' : 'Boş'}`}
          >
            {c}
          </div>
        );
      }

      seatRows.push(
        <div key={rowLetter} className={styles.row}>
          <div className={styles.rowLabel}>{rowLetter}</div>
          <div className={styles.seats}>{rowSeats}</div>
          <div className={styles.rowLabel}>{rowLetter}</div>
        </div>
      );
    }
    return seatRows;
  };

  return (
    <div className="container animateFade" style={{ padding: "4rem 2rem 6rem" }}>
      {/* Show Info Details Header */}
      <div className={styles.detailsHeader}>
        <span className="badge" style={{ marginBottom: "1rem" }}>Bilet Alma Ekranı</span>
        <h1 className={styles.title}>{show.title}</h1>
        <div className={styles.metaInfo}>
          <div className={styles.metaItem}>
            <Calendar size={16} color="var(--primary)" />
            <span>{formatTurkishDate(show.date)}</span>
          </div>
          <div className={styles.metaItem}>
            <Clock size={16} color="var(--primary)" />
            <span>{show.durationMinutes} Dakika</span>
          </div>
        </div>
      </div>

      <div className={styles.bookingContainer}>
        {/* LEFT COLUMN: Seat selection or success screen */}
        <div className="glassCard" style={{ padding: "1.5rem" }}>
          {step === "success" ? (
            <div className={styles.ticketSuccess}>
              <div className={styles.successIcon}>
                <Check size={28} />
              </div>
              <h2 style={{ fontSize: "1.8rem", fontWeight: 700 }}>Ödeme Başarılı!</h2>
              <p style={{ color: "var(--text-muted)", maxWidth: "450px" }}>
                Biletiniz başarıyla onaylandı. Canlı yayın saatinde sisteme giriş yapmak için bilet kodunuzu kullanabilirsiniz.
              </p>
              
              <div className={styles.ticketBadge}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>
                  Bilet Referans Kodunuz
                </span>
                <div className={styles.ticketCode}>{successCode}</div>
              </div>

              <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border)", borderRadius: "8px", padding: "1.25rem", width: "100%", maxWidth: "450px", textAlign: "left" }}>
                <h3 style={{ fontSize: "1rem", marginBottom: "0.5rem", color: "#fff", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Video size={16} color="var(--primary)" />
                  Yayına Nasıl Katılacaksınız?
                </h3>
                <ol style={{ paddingLeft: "1.25rem", fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                  <li>Yukarıdaki bilet kodunu kopyalayın.</li>
                  <li>Sitedeki <strong>"Bilet Sorgula"</strong> veya <strong>"Canlı Yayına Katıl"</strong> sayfasına gidin.</li>
                  <li>Bilet kodunuzu girerek <strong>"Giriş Yap"</strong> butonuna tıklayın.</li>
                  <li>Oyun saatinde aktif hale gelecek Zoom toplantı bağlantısına yönlendirileceksiniz.</li>
                </ol>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <Link href="/" className="btnPrimary">
                  Anasayfaya Dön
                </Link>
                <Link href="/bilet-sorgula" className="btnAccent">
                  Yayına Giriş Yap
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className={styles.seatingMap}>
                <div className={styles.stage}>Sahne / Ekran</div>
                
                {/* 2D Grid Layout */}
                <div className={styles.grid}>
                  {renderSeatMap()}
                </div>

                {/* Seat State Legend */}
                <div className={styles.legend}>
                  <div className={styles.legendItem}>
                    <div className={styles.legendColor} />
                    <span>Standart ({show.basePrice} {siteConfig.booking.currency})</span>
                  </div>
                  <div className={styles.legendItem}>
                    <div className={`${styles.legendColor} ${styles.seatVip}`} />
                    <span>VIP ({show.basePrice * siteConfig.booking.vipRowMultiplier} {siteConfig.booking.currency})</span>
                  </div>
                  <div className={styles.legendItem}>
                    <div className={`${styles.legendColor} ${styles.seatSelected}`} />
                    <span>Seçili</span>
                  </div>
                  <div className={styles.legendItem}>
                    <div className={`${styles.legendColor} ${styles.seatOccupied}`} />
                    <span>Dolu</span>
                  </div>
                  <div className={styles.legendItem}>
                    <div className={`${styles.legendColor} ${styles.seatBlocked}`} />
                    <span>Bloke</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Ticket Summary / Form / Payment inputs */}
        {step !== "success" && (
          <div className="glassCard ${styles.checkoutSidebar}">
            <h2 className={styles.sidebarTitle}>Bilet Detayları</h2>
            
            <ul className={styles.recapList}>
              <li className={styles.recapRow}>
                <span className={styles.recapLabel}>Oyun</span>
                <span className={styles.recapValue}>{show.title}</span>
              </li>
              <li className={styles.recapRow}>
                <span className={styles.recapLabel}>Tarih</span>
                <span className={styles.recapValue}>{formatTurkishDate(show.date)}</span>
              </li>
              <li className={styles.recapRow}>
                <span className={styles.recapLabel}>Koltuklar</span>
                <span className={styles.recapValue} style={{ color: selectedSeats.length > 0 ? "var(--primary)" : "var(--text-muted)" }}>
                  {selectedSeats.length > 0 ? selectedSeats.join(", ") : "Seçilmedi"}
                </span>
              </li>
              <li className={styles.recapRow} style={{ borderTop: "1px solid var(--border)", paddingTop: "1rem", marginTop: "1rem" }}>
                <span className={styles.recapLabel} style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--foreground)" }}>Toplam Tutar</span>
                <span className={styles.recapValue} style={{ fontSize: "1.25rem", color: "var(--accent)", fontWeight: 800 }}>
                  {totalPrice} {siteConfig.booking.currency}
                </span>
              </li>
            </ul>

            {selectedSeats.length === 0 ? (
              <div style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem", padding: "1.5rem 0" }}>
                <Armchair size={36} style={{ display: "block", margin: "0 auto 0.75rem", opacity: 0.4 }} />
                Devam etmek için lütfen soldaki haritadan en az bir boş koltuk seçiniz.
              </div>
            ) : (
              <div>
                {/* STEP 1: Enter Customer Info */}
                {step === "select" && (
                  <button onClick={() => setStep("details")} className="btnPrimary" style={{ width: "100%", justifyContent: "center" }}>
                    Kişisel Bilgileri Gir
                    <ArrowRight size={18} />
                  </button>
                )}

                {/* STEP 2: Checkout Details Form */}
                {step === "details" && (
                  <form onSubmit={handleDetailsSubmit} className="animateFade">
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Adınız Soyadınız *</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Adınızı ve soyadınızı girin"
                        required
                      />
                    </div>
                    
                    <div className={styles.formGroup}>
                      <label className={styles.label}>E-Posta Adresiniz *</label>
                      <input
                        type="email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Bilet kodunuz bu adrese iletilecektir"
                        required
                      />
                    </div>

                    <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                      <button type="button" onClick={() => setStep("select")} className="btnSecondary" style={{ flex: 1, justifyContent: "center" }}>
                        <ArrowLeft size={16} /> Geri
                      </button>
                      <button type="submit" className="btnPrimary" style={{ flex: 2, justifyContent: "center" }}>
                        Ödemeye Geç <ArrowRight size={16} />
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 3: Payment (Mocked Credit Card form) */}
                {step === "payment" && (
                  <form onSubmit={handlePaymentSubmit} className="animateFade">
                    <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px dashed var(--border)", borderRadius: "8px", padding: "1rem", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      <Lock size={14} color="#2ecc71" />
                      <span>Güvenli Simüle Ödeme Sistemi (Mock Checkout)</span>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Kart Sahibinin Adı *</label>
                      <input
                        type="text"
                        className={styles.input}
                        defaultValue={name}
                        placeholder="Kart üzerindeki isim"
                        required
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Kart Numarası *</label>
                      <div style={{ position: "relative" }}>
                        <input
                          type="text"
                          maxLength={19}
                          className={styles.input}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, "").replace(/(\d{4})/g, "$1 ").trim())}
                          placeholder="1234 5678 1234 5678"
                          required
                          style={{ paddingLeft: "2.5rem" }}
                        />
                        <CreditCard size={16} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }} />
                      </div>
                    </div>

                    <div className={styles.cardInputGrid}>
                      <div className={styles.formGroup}>
                        <label className={styles.label}>Son Kul. Tarihi *</label>
                        <input
                          type="text"
                          maxLength={5}
                          className={styles.input}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="AA/YY"
                          required
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label className={styles.label}>CVV *</label>
                        <input
                          type="password"
                          maxLength={3}
                          className={styles.input}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="123"
                          required
                        />
                      </div>
                    </div>

                    {bookingError && (
                      <div style={{ color: "var(--primary)", fontSize: "0.85rem", margin: "1rem 0", fontWeight: 500 }}>
                        {bookingError}
                      </div>
                    )}

                    <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                      <button type="button" onClick={() => setStep("details")} className="btnSecondary" style={{ flex: 1, justifyContent: "center" }} disabled={isSubmitting}>
                        Geri
                      </button>
                      <button type="submit" className="btnAccent" style={{ flex: 2, justifyContent: "center" }} disabled={isSubmitting}>
                        {isSubmitting ? "Ödeniyor..." : `Ödeme Yap (${totalPrice} ₺)`}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
