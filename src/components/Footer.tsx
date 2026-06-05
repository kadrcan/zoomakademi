import React from "react";
import Link from "next/link";
import { Play, Mail, Phone, MapPin } from "lucide-react";
import styles from "./Footer.module.css";
import siteConfig from "../config/siteConfig.json";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          {/* Brand Column */}
          <div className={styles.brandCol}>
            <div className={styles.logo}>
              <Play size={20} fill="var(--primary)" color="var(--primary)" />
              <span>
                {siteConfig.branding.name.split(" ")[0]}
                <span className={styles.logoAccent}>
                  {" "}
                  {siteConfig.branding.name.split(" ").slice(1).join(" ")}
                </span>
              </span>
            </div>
            <p className={styles.description}>
              {siteConfig.branding.description}
            </p>
            <div className={styles.socials}>
              {siteConfig.branding.socials.instagram && (
                <a href={siteConfig.branding.socials.instagram} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </a>
              )}
              {siteConfig.branding.socials.twitter && (
                <a href={siteConfig.branding.socials.twitter} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Twitter">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
                </a>
              )}
              {siteConfig.branding.socials.youtube && (
                <a href={siteConfig.branding.socials.youtube} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="YouTube">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"></path><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"></polygon></svg>
                </a>
              )}
              {siteConfig.branding.socials.facebook && (
                <a href={siteConfig.branding.socials.facebook} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Facebook">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                </a>
              )}
            </div>
          </div>

          {/* Links Column */}
          <div>
            <h3 className={styles.title}>Hızlı Bağlantılar</h3>
            <ul className={styles.links}>
              <li>
                <Link href="/oyunlar">Repertuar (Oyunlar)</Link>
              </li>
              <li>
                <Link href="/ekip">Kadro & Ekibimiz</Link>
              </li>
              <li>
                <Link href="/basvuru">Katıl / Başvur</Link>
              </li>
              <li>
                <Link href="/bilet-sorgula">Bilet Sorgula</Link>
              </li>
              <li>
                <Link href="/admin">Admin Yönetim</Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className={styles.title}>İletişim</h3>
            <div className={styles.contactInfo}>
              <div className={styles.contactItem}>
                <Mail size={16} className={styles.contactIcon} />
                <span>{siteConfig.branding.email}</span>
              </div>
              <div className={styles.contactItem}>
                <Phone size={16} className={styles.contactIcon} />
                <span>{siteConfig.branding.phone}</span>
              </div>
              <div className={styles.contactItem}>
                <MapPin size={16} className={styles.contactIcon} />
                <span>{siteConfig.branding.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={styles.bottom}>
          <p>© {currentYear} {siteConfig.branding.name}. Tüm Hakları Saklıdır.</p>
          <p style={{ fontSize: "0.8rem", opacity: 0.5 }}>
            Design & Technology by Antigravity Studio
          </p>
        </div>
      </div>
    </footer>
  );
}
