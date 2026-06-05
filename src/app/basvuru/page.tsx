"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, Briefcase, GraduationCap, CheckCircle, Send, ArrowLeft } from "lucide-react";
import styles from "./page.module.css";
import { createApplication } from "../actions";

export default function ApplicationPage() {
  const [type, setType] = useState<"ACTOR" | "CREW" | "ACADEMY_STUDENT">("ACTOR");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) {
      setSubmitError("Lütfen tüm zorunlu alanları doldurunuz.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await createApplication({
        applicantName: name,
        email,
        phone,
        type,
        notes,
      });

      if (response.success) {
        setIsSuccess(true);
      } else {
        setSubmitError(response.error || "Bir hata oluştu.");
      }
    } catch (err) {
      setSubmitError("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="container" style={{ padding: "4rem 2rem 6rem" }}>
        <div className={`glassCard ${styles.successCard} animateSlideUp`}>
          <div className={styles.successIcon}>
            <CheckCircle size={36} />
          </div>
          <h1 style={{ fontSize: "2rem", fontWeight: 700 }}>Başvurunuz Alındı!</h1>
          <p style={{ color: "var(--text-muted)", maxWidth: "500px", margin: "0 auto", lineHeight: 1.6 }}>
            Başvurunuz başarıyla kaydedilmiştir. Yaratıcı ekibimiz bilgilerinizi inceledikten sonra e-posta veya telefon yoluyla sizinle iletişime geçecektir.
          </p>
          <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem" }}>
            <Link href="/" className="btnPrimary">
              Anasayfaya Dön
            </Link>
            <button onClick={() => {
              setIsSuccess(false);
              setName("");
              setEmail("");
              setPhone("");
              setNotes("");
            }} className="btnSecondary">
              Yeni Başvuru Yap
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container animateFade" style={{ padding: "4rem 2rem 6rem" }}>
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: "1rem" }}>
          Ekibimize <span className="primaryGlowText">Katılın</span>
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto" }}>
          Zoom Tiyatrosu ekibinde yer almak, projelerimizde oynamak ya da Dijital Oyunculuk Akademimize katılmak için formu doldurun.
        </p>
      </div>

      <div className={`glassCard ${styles.formWrapper} animateSlideUp`}>
        <form onSubmit={handleSubmit}>
          {/* Form Type Tabs */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Başvuru Türü</label>
            <div className={styles.typeGrid}>
              <button
                type="button"
                className={`${styles.typeCard} ${type === "ACTOR" ? styles.typeActive : ""}`}
                onClick={() => setType("ACTOR")}
              >
                <User size={20} />
                <span>Oyuncu</span>
              </button>
              
              <button
                type="button"
                className={`${styles.typeCard} ${type === "CREW" ? styles.typeActive : ""}`}
                onClick={() => setType("CREW")}
              >
                <Briefcase size={20} />
                <span>Teknik Ekip</span>
              </button>
              
              <button
                type="button"
                className={`${styles.typeCard} ${type === "ACADEMY_STUDENT" ? styles.typeActive : ""}`}
                onClick={() => setType("ACADEMY_STUDENT")}
              >
                <GraduationCap size={20} />
                <span>Akademi</span>
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div className={styles.formGroup}>
            <label htmlFor="name" className={styles.label}>Adınız Soyadınız *</label>
            <input
              type="text"
              id="name"
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adınızı ve soyadınızı girin"
              required
            />
          </div>

          {/* Email */}
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>E-Posta Adresiniz *</label>
            <input
              type="email"
              id="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta adresinizi girin"
              required
            />
          </div>

          {/* Phone */}
          <div className={styles.formGroup}>
            <label htmlFor="phone" className={styles.label}>Telefon Numaranız *</label>
            <input
              type="tel"
              id="phone"
              className={styles.input}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Örn: 0555 123 4567"
              required
            />
          </div>

          {/* Experience / Notes */}
          <div className={styles.formGroup}>
            <label htmlFor="notes" className={styles.label}>
              {type === "ACTOR" && "Tiyatro Deneyiminiz ve Motivasyonunuz"}
              {type === "CREW" && "Teknik Bilgileriniz, OBS/Ses/Işık Deneyimleriniz"}
              {type === "ACADEMY_STUDENT" && "Neden Dijital Tiyatro Eğitimi Almak İstiyorsunuz?"}
              {" *"}
            </label>
            <textarea
              id="notes"
              className={styles.textarea}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Deneyimlerinizden kısaca bahsedin..."
              required
            />
          </div>

          {submitError && (
            <div style={{ color: "var(--primary)", fontSize: "0.9rem", marginBottom: "1.5rem", fontWeight: 500 }}>
              {submitError}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "2rem" }}>
            <Link href="/" className="btnSecondary" style={{ padding: "0.6rem 1.25rem", fontSize: "0.9rem" }}>
              <ArrowLeft size={16} />
              Geri Dön
            </Link>
            
            <button type="submit" className="btnPrimary" disabled={isSubmitting}>
              {isSubmitting ? "Gönderiliyor..." : "Başvuruyu Gönder"}
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
