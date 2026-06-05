"use client";

import React, { useState } from "react";
import { 
  Film, 
  Plus, 
  Trash2, 
  Play, 
  Users, 
  Ticket, 
  Calendar, 
  Clock, 
  Video, 
  Check, 
  Mail, 
  Phone, 
  Armchair,
  X,
  RefreshCw
} from "lucide-react";
import styles from "./AdminClient.module.css";
import { createShow, deleteShow, updateShowStatus } from "../actions";

interface Show {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  date: string;
  durationMinutes: number;
  basePrice: number;
  zoomMeetingLink: string;
  status: string;
  seatingLayout: string;
}

interface Application {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  type: string;
  notes: string;
  createdAt: string;
}

interface TicketRecap {
  id: string;
  ticketCode: string;
  customerName: string;
  customerEmail: string;
  seatNumbers: string;
  totalPrice: number;
  purchasedAt: string;
  showTitle: string;
}

interface AdminClientProps {
  initialShows: Show[];
  initialApplications: Application[];
  initialTickets: TicketRecap[];
}

export default function AdminClient({ 
  initialShows, 
  initialApplications, 
  initialTickets 
}: AdminClientProps) {
  // Tabs and lists state
  const [activeTab, setActiveTab] = useState<"shows" | "applications" | "tickets">("shows");
  const [shows, setShows] = useState<Show[]>(initialShows);
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  const [tickets, setTickets] = useState<TicketRecap[]>(initialTickets);

  // Show CRUD form states
  const [isAddingShow, setIsAddingShow] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showDate, setShowDate] = useState("");
  const [duration, setDuration] = useState(90);
  const [basePrice, setBasePrice] = useState(100);
  const [zoomLink, setZoomLink] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  
  // Custom Seating Layout Configuration
  const [rowCount, setRowCount] = useState(6);
  const [colCount, setColCount] = useState(8);
  const [vipRowsInput, setVipRowsInput] = useState("1"); // Row numbers comma separated
  const [blockedSeatsInput, setBlockedSeatsInput] = useState(""); // e.g. "A5, A6"
  
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helpers
  const formatTurkishDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getApplicationBadge = (type: string) => {
    switch (type) {
      case "ACTOR":
        return <span className={`${styles.badge} ${styles.badgeActor}`}>Oyuncu</span>;
      case "CREW":
        return <span className={`${styles.badge} ${styles.badgeCrew}`}>Teknik Ekip</span>;
      case "ACADEMY_STUDENT":
        return <span className={`${styles.badge} ${styles.badgeStudent}`}>Akademi</span>;
      default:
        return <span className={styles.badge}>{type}</span>;
    }
  };

  // Compile Seating Layout from inputs
  const compileLayout = () => {
    const vipRows = vipRowsInput
      .split(",")
      .map(r => parseInt(r.trim()))
      .filter(r => !isNaN(r) && r > 0 && r <= rowCount);
      
    const blockedSeats = blockedSeatsInput
      .split(",")
      .map(s => s.trim().toUpperCase())
      .filter(s => s.length > 1);

    return JSON.stringify({
      rows: rowCount,
      cols: colCount,
      vipRows,
      blockedSeats
    });
  };

  // Seating Layout Preview helper
  const getRowLetter = (index: number) => String.fromCharCode(65 + index);
  const parsedVipRows = vipRowsInput.split(",").map(r => parseInt(r.trim())).filter(r => !isNaN(r));
  const parsedBlockedSeats = blockedSeatsInput.split(",").map(s => s.trim().toUpperCase());

  // CRUD handlers
  const handleAddShow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !showDate || !zoomLink) {
      setFormError("Lütfen zorunlu tüm alanları doldurun.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    const layoutJSON = compileLayout();

    try {
      const result = await createShow({
        title,
        description,
        date: showDate,
        durationMinutes: duration,
        basePrice,
        zoomMeetingLink: zoomLink,
        status,
        seatingLayout: layoutJSON
      });

      if (result.success && result.id) {
        // Update state
        const newShow: Show = {
          id: result.id,
          title,
          description,
          posterUrl: "/images/posters/default.jpg",
          date: new Date(showDate).toISOString(),
          durationMinutes: duration,
          basePrice,
          zoomMeetingLink: zoomLink,
          status,
          seatingLayout: layoutJSON
        };
        setShows([newShow, ...shows]);
        
        // Reset Form
        setIsAddingShow(false);
        setTitle("");
        setDescription("");
        setShowDate("");
        setDuration(90);
        setBasePrice(100);
        setZoomLink("");
        setRowCount(6);
        setColCount(8);
        setVipRowsInput("1");
        setBlockedSeatsInput("");
      } else {
        setFormError(result.error || "Oyun oluşturulamadı.");
      }
    } catch (err) {
      setFormError("Oyun oluşturulurken bağlantı hatası meydana geldi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteShow = async (id: string) => {
    if (!confirm("Bu oyunu silmek istediğinizden emin misiniz? Bu oyuna ait satılmış biletler de silinecektir!")) {
      return;
    }

    try {
      const result = await deleteShow(id);
      if (result.success) {
        setShows(shows.filter(s => s.id !== id));
        // Filter out deleted tickets
        setTickets(tickets.filter(t => t.showTitle !== shows.find(s => s.id === id)?.title));
      } else {
        alert(result.error || "Oyun silinemedi.");
      }
    } catch (err) {
      alert("Ağ hatası nedeniyle oyun silinemedi.");
    }
  };

  const handleStatusChange = async (id: string, currentStatus: string) => {
    // ACTIVE -> ARCHIVED -> UPCOMING loop
    let nextStatus = "ACTIVE";
    if (currentStatus === "ACTIVE") nextStatus = "ARCHIVED";
    else if (currentStatus === "ARCHIVED") nextStatus = "UPCOMING";

    try {
      const result = await updateShowStatus(id, nextStatus);
      if (result.success) {
        setShows(shows.map(s => s.id === id ? { ...s, status: nextStatus } : s));
      } else {
        alert(result.error || "Durum güncellenemedi.");
      }
    } catch (err) {
      alert("Ağ hatası nedeniyle durum güncellenemedi.");
    }
  };

  return (
    <div className={`container ${styles.dashboard} animateFade`}>
      <div className={styles.titleSection}>
        <div>
          <h1 style={{ fontSize: "2.5rem", fontWeight: 800 }}>Yönetici <span className="primaryGlowText">Paneli</span></h1>
          <p style={{ color: "var(--text-muted)", marginTop: "0.25rem" }}>Tiyatro sahne repertuarı, bilet satışları ve başvuruları yönetin.</p>
        </div>
        
        {activeTab === "shows" && !isAddingShow && (
          <button onClick={() => setIsAddingShow(true)} className="btnPrimary">
            <Plus size={18} />
            Yeni Oyun Ekle
          </button>
        )}
      </div>

      {/* Tabs Menu */}
      <ul className={styles.tabs}>
        <li className={`${styles.tabItem} ${activeTab === "shows" ? styles.tabItemActive : ""}`}>
          <button onClick={() => { setActiveTab("shows"); setIsAddingShow(false); }}>
            <Film size={16} style={{ marginRight: "0.5rem", verticalAlign: "middle" }} />
            Oyunları Yönet
          </button>
        </li>
        <li className={`${styles.tabItem} ${activeTab === "applications" ? styles.tabItemActive : ""}`}>
          <button onClick={() => { setActiveTab("applications"); setIsAddingShow(false); }}>
            <Users size={16} style={{ marginRight: "0.5rem", verticalAlign: "middle" }} />
            Başvurular ({applications.length})
          </button>
        </li>
        <li className={`${styles.tabItem} ${activeTab === "tickets" ? styles.tabItemActive : ""}`}>
          <button onClick={() => { setActiveTab("tickets"); setIsAddingShow(false); }}>
            <Ticket size={16} style={{ marginRight: "0.5rem", verticalAlign: "middle" }} />
            Bilet Satışları ({tickets.length})
          </button>
        </li>
      </ul>

      {/* TABS CONTENT */}

      {/* 1. SHOWS MANAGEMENT TAB */}
      {activeTab === "shows" && (
        <div>
          {isAddingShow ? (
            /* Add Show Form Card */
            <div className="glassCard animateSlideUp" style={{ padding: "2.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", borderBottom: "1px solid var(--border)", paddingBottom: "1rem" }}>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Yeni Gösteri Ekle</h2>
                <button 
                  onClick={() => setIsAddingShow(false)} 
                  style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAddShow}>
                <div className={styles.formGrid}>
                  {/* Left Column Fields */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                    <div className="formGroup">
                      <label className="label" style={{ fontWeight: 600 }}>Oyun Başlığı *</label>
                      <input 
                        type="text" 
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)} 
                        className="input" 
                        placeholder="Örn: Dijital Hamlet" 
                        required 
                      />
                    </div>

                    <div className="formGroup">
                      <label className="label" style={{ fontWeight: 600 }}>Açıklama / Konu *</label>
                      <textarea 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        className="textarea" 
                        placeholder="Oyun konusunu detaylandırın..." 
                        style={{ minHeight: "100px" }}
                        required 
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                      <div className="formGroup">
                        <label className="label" style={{ fontWeight: 600 }}>Oyun Tarihi & Saati *</label>
                        <input 
                          type="datetime-local" 
                          value={showDate} 
                          onChange={(e) => setShowDate(e.target.value)} 
                          className="input" 
                          required 
                        />
                      </div>
                      <div className="formGroup">
                        <label className="label" style={{ fontWeight: 600 }}>Süre (Dakika) *</label>
                        <input 
                          type="number" 
                          value={duration} 
                          onChange={(e) => setDuration(parseInt(e.target.value))} 
                          className="input" 
                          min={1} 
                          required 
                        />
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                      <div className="formGroup">
                        <label className="label" style={{ fontWeight: 600 }}>Standart Bilet Fiyatı (₺) *</label>
                        <input 
                          type="number" 
                          value={basePrice} 
                          onChange={(e) => setBasePrice(parseFloat(e.target.value))} 
                          className="input" 
                          min={0} 
                          required 
                        />
                      </div>
                      <div className="formGroup">
                        <label className="label" style={{ fontWeight: 600 }}>Gösterim Durumu *</label>
                        <select 
                          value={status} 
                          onChange={(e) => setStatus(e.target.value)} 
                          className="select"
                          style={{
                            background: "rgba(255, 255, 255, 0.03)",
                            border: "1px solid var(--border)",
                            borderRadius: "6px",
                            padding: "0.65rem 0.9rem",
                            color: "var(--foreground)"
                          }}
                        >
                          <option value="ACTIVE" style={{ background: "#0A0A0C" }}>Canlı Vizyon (Bilet Satışına Açık)</option>
                          <option value="UPCOMING" style={{ background: "#0A0A0C" }}>Yakında Vizyonda</option>
                          <option value="ARCHIVED" style={{ background: "#0A0A0C" }}>Tamamlandı / Arşiv</option>
                        </select>
                      </div>
                    </div>

                    <div className="formGroup">
                      <label className="label" style={{ fontWeight: 600 }}>Zoom Toplantı Bağlantısı *</label>
                      <input 
                        type="url" 
                        value={zoomLink} 
                        onChange={(e) => setZoomLink(e.target.value)} 
                        className="input" 
                        placeholder="https://zoom.us/j/..." 
                        required 
                      />
                    </div>
                  </div>

                  {/* Right Column Seating Layout Configurator */}
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Sahne Koltuk Düzeni Konfigüratörü</h3>
                    
                    <div className={styles.layoutConfigurator}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                        <div className="formGroup">
                          <label className="label">Satır Sayısı</label>
                          <input 
                            type="number" 
                            value={rowCount} 
                            onChange={(e) => setRowCount(Math.min(12, Math.max(1, parseInt(e.target.value) || 1)))} 
                            className="input" 
                            min={1} 
                            max={12} 
                          />
                        </div>
                        <div className="formGroup">
                          <label className="label">Koltuk Sayısı (Satır Başı)</label>
                          <input 
                            type="number" 
                            value={colCount} 
                            onChange={(e) => setColCount(Math.min(16, Math.max(1, parseInt(e.target.value) || 1)))} 
                            className="input" 
                            min={1} 
                            max={16} 
                          />
                        </div>
                      </div>

                      <div className="formGroup" style={{ marginBottom: "1rem" }}>
                        <label className="label">VIP Satırlar (Virgülle ayırın, örn: 1, 2)</label>
                        <input 
                          type="text" 
                          value={vipRowsInput} 
                          onChange={(e) => setVipRowsInput(e.target.value)} 
                          className="input" 
                          placeholder="Örn: 1, 2" 
                        />
                      </div>

                      <div className="formGroup">
                        <label className="label">Bloke Koltuklar (Virgülle ayırın, örn: A5, B6)</label>
                        <input 
                          type="text" 
                          value={blockedSeatsInput} 
                          onChange={(e) => setBlockedSeatsInput(e.target.value)} 
                          className="input" 
                          placeholder="Örn: A5, B6" 
                        />
                      </div>

                      {/* Real-time 2D seating layout preview */}
                      <div style={{ marginTop: "1.5rem" }}>
                        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600 }}>Düzen Önizleme</span>
                        <div className={styles.previewGrid}>
                          {Array.from({ length: rowCount }).map((_, r) => {
                            const rowLetter = getRowLetter(r);
                            const isVip = parsedVipRows.includes(r + 1);

                            return (
                              <div key={r} className={styles.previewRow}>
                                <span style={{ fontSize: "0.6rem", width: "10px", color: "rgba(255,255,255,0.3)" }}>{rowLetter}</span>
                                {Array.from({ length: colCount }).map((_, c) => {
                                  const colIndex = c + 1;
                                  const seatName = `${rowLetter}${colIndex}`;
                                  const isBlocked = parsedBlockedSeats.includes(seatName);

                                  let seatClass = styles.previewSeat;
                                  if (isBlocked) seatClass = `${styles.previewSeat} ${styles.previewBlocked}`;
                                  else if (isVip) seatClass = `${styles.previewSeat} ${styles.previewVip}`;

                                  return <div key={c} className={seatClass} title={seatName} />;
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  </div>

                  {formError && (
                    <div style={{ gridColumn: "span 2", color: "var(--primary)", fontWeight: 500, fontSize: "0.9rem" }}>
                      {formError}
                    </div>
                  )}

                  {/* Form Submission */}
                  <div className={styles.formActions}>
                    <button 
                      type="button" 
                      onClick={() => setIsAddingShow(false)} 
                      className="btnSecondary"
                      disabled={isSubmitting}
                    >
                      İptal Et
                    </button>
                    <button 
                      type="submit" 
                      className="btnPrimary"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Ekleniyor..." : "Gösteriyi Sahneye Al"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          ) : (
            /* Shows List Grid card manager */
            <div className={styles.showMgmtGrid}>
              {shows.map((show) => {
                const isLive = show.status === "ACTIVE";
                const isUpcoming = show.status === "UPCOMING";
                
                return (
                  <div key={show.id} className={`glassCard ${styles.mgmtCard}`}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                        <h3 style={{ fontSize: "1.25rem", fontWeight: 700 }}>{show.title}</h3>
                        <span 
                          onClick={() => handleStatusChange(show.id, show.status)}
                          className={`${styles.badge} pulseGlow`}
                          style={{ 
                            background: isLive ? "rgba(46, 204, 113, 0.1)" : isUpcoming ? "rgba(255, 215, 0, 0.1)" : "rgba(255,255,255,0.05)",
                            color: isLive ? "#2ecc71" : isUpcoming ? "var(--accent)" : "var(--text-muted)",
                            border: `1px solid ${isLive ? "rgba(46,204,113,0.2)" : isUpcoming ? "rgba(255,215,0,0.2)" : "rgba(255,255,255,0.1)"}`,
                            cursor: "pointer"
                          }}
                          title="Gösterim durumunu değiştirmek için tıklayın"
                        >
                          {show.status === "ACTIVE" ? "Canlı Vizyon" : show.status === "UPCOMING" ? "Yakında" : "Arşiv"}
                        </span>
                      </div>
                      
                      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: "2.75rem", lineHeight: 1.6 }}>
                        {show.description}
                      </p>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <Calendar size={14} color="var(--primary)" />
                        <span>{formatTurkishDate(show.date)}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <Clock size={14} color="var(--primary)" />
                        <span>{show.durationMinutes} Dakika</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <Video size={14} color="var(--primary)" />
                        <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                          {show.zoomMeetingLink}
                        </span>
                      </div>
                    </div>

                    <div className={styles.mgmtActions}>
                      <div>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block" }}>Bilet Fiyatı</span>
                        <span style={{ fontSize: "1.1rem", color: "var(--accent)", fontWeight: 700 }}>{show.basePrice} ₺</span>
                      </div>
                      
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button 
                          onClick={() => handleStatusChange(show.id, show.status)} 
                          className="btnSecondary" 
                          style={{ padding: "0.4rem 0.75rem", fontSize: "0.75rem" }}
                          title="Gösterim Durumunu Güncelle"
                        >
                          <RefreshCw size={14} />
                          Statü
                        </button>
                        <button 
                          onClick={() => handleDeleteShow(show.id)} 
                          className="btnSecondary" 
                          style={{ padding: "0.4rem 0.75rem", fontSize: "0.75rem", color: "var(--primary)", borderColor: "rgba(229, 9, 20, 0.2)" }}
                          title="Gösteriyi Sil"
                        >
                          <Trash2 size={14} />
                          Sil
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. APPLICATIONS MANAGEMENT TAB */}
      {activeTab === "applications" && (
        <div className={`glassCard ${styles.tableCard} animateSlideUp`}>
          {applications.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
              Kayıtlı başvuru bulunmamaktadır.
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Ad Soyad</th>
                  <th>Grup / Tür</th>
                  <th>İletişim</th>
                  <th>Deneyim & Notlar</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td style={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                      {new Date(app.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td style={{ fontWeight: 600, color: "#fff" }}>{app.applicantName}</td>
                    <td>{getApplicationBadge(app.type)}</td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.8rem" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          <Mail size={12} /> {app.email}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          <Phone size={12} /> {app.phone}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontSize: "0.85rem", maxWidth: "300px", lineHeight: 1.5 }}>{app.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 3. TICKETS LIST TAB */}
      {activeTab === "tickets" && (
        <div className={`glassCard ${styles.tableCard} animateSlideUp`}>
          {tickets.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
              Satılan bilet kaydı bulunmamaktadır.
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Satış Tarihi</th>
                  <th>Bilet Kodu</th>
                  <th>Müşteri Bilgileri</th>
                  <th>Oyun Adı</th>
                  <th>Koltuklar</th>
                  <th>Toplam Tutar</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td style={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                      {new Date(ticket.purchasedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td style={{ fontFamily: "monospace", color: "var(--accent)", fontWeight: 700 }}>
                      {ticket.ticketCode}
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
                        <span style={{ fontWeight: 600, color: "#fff" }}>{ticket.customerName}</span>
                        <span style={{ fontSize: "0.8rem", opacity: 0.7 }}>{ticket.customerEmail}</span>
                      </div>
                    </td>
                    <td style={{ color: "#fff", fontWeight: 500 }}>{ticket.showTitle}</td>
                    <td style={{ color: "var(--primary)", fontWeight: 600 }}>{ticket.seatNumbers}</td>
                    <td style={{ fontWeight: 700, color: "#fff" }}>{ticket.totalPrice} ₺</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
