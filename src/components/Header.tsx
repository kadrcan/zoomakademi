"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Play, Menu, X, Ticket, LayoutDashboard } from "lucide-react";
import styles from "./Header.module.css";
import siteConfig from "../config/siteConfig.json";

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  return (
    <header className={styles.header}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          <Play size={24} fill="var(--primary)" color="var(--primary)" />
          <span>
            {siteConfig.branding.name.split(" ")[0]}
            <span className={styles.logoAccent}>
              {" "}
              {siteConfig.branding.name.split(" ").slice(1).join(" ")}
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav>
          <ul className={styles.navLinks}>
            <li className={styles.navItem}>
              <Link href="/oyunlar" className={isActive("/oyunlar") ? styles.activeLink : ""}>
                Oyunlar
              </Link>
            </li>
            <li className={styles.navItem}>
              <Link href="/ekip" className={isActive("/ekip") ? styles.activeLink : ""}>
                Kadro & Ekip
              </Link>
            </li>
            <li className={styles.navItem}>
              <Link href="/basvuru" className={isActive("/basvuru") ? styles.activeLink : ""}>
                Katıl / Başvur
              </Link>
            </li>
            <li className={styles.navItem}>
              <Link href="/bilet-sorgula" className={isActive("/bilet-sorgula") ? styles.activeLink : ""}>
                Bilet Sorgula
              </Link>
            </li>
          </ul>
        </nav>

        <div className={styles.actions}>
          <Link href="/bilet-sorgula" className="btnAccent" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
            <Ticket size={16} />
            Canlı Yayına Katıl
          </Link>
          <Link href="/admin" className="btnSecondary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
            <LayoutDashboard size={16} />
            Admin Paneli
          </Link>
        </div>

        {/* Mobile menu button */}
        <button 
          className={styles.mobileMenuBtn} 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Menüyü Aç"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div 
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            width: "100%",
            background: "rgba(10, 10, 12, 0.95)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid var(--border)",
            padding: "1.5rem 2rem",
            display: "flex",
            flexDirection: "column",
            gap: "1.25rem",
            zIndex: 99
          }}
          className="animateFade"
        >
          <Link 
            href="/oyunlar" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: "1.1rem", fontWeight: 500, color: isActive("/oyunlar") ? "var(--foreground)" : "var(--text-muted)" }}
          >
            Oyunlar
          </Link>
          <Link 
            href="/ekip" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: "1.1rem", fontWeight: 500, color: isActive("/ekip") ? "var(--foreground)" : "var(--text-muted)" }}
          >
            Kadro & Ekip
          </Link>
          <Link 
            href="/basvuru" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: "1.1rem", fontWeight: 500, color: isActive("/basvuru") ? "var(--foreground)" : "var(--text-muted)" }}
          >
            Katıl / Başvur
          </Link>
          <Link 
            href="/bilet-sorgula" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: "1.1rem", fontWeight: 500, color: isActive("/bilet-sorgula") ? "var(--foreground)" : "var(--text-muted)" }}
          >
            Bilet Sorgula
          </Link>
          <hr style={{ border: "0", borderTop: "1px solid var(--border)", margin: "0.5rem 0" }} />
          <Link 
            href="/bilet-sorgula" 
            onClick={() => setMobileMenuOpen(false)}
            className="btnAccent" 
            style={{ justifyContent: "center" }}
          >
            <Ticket size={18} />
            Canlı Yayına Katıl
          </Link>
          <Link 
            href="/admin" 
            onClick={() => setMobileMenuOpen(false)}
            className="btnSecondary" 
            style={{ justifyContent: "center" }}
          >
            <LayoutDashboard size={18} />
            Admin Paneli
          </Link>
        </div>
      )}
    </header>
  );
}
