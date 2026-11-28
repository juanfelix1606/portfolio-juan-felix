"use client";

import Link from "next/link";
import { Menu, Moon, Sun, X } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { useState } from "react";

function Navigation() {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>Juan Felix<span aria-hidden="true">.</span></Link>
        <button className="icon-button menu-button" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav id="navigation" aria-label="Main navigation" className={`nav${open ? " open" : ""}`}>
          {[["Home", "/"], ["Projects", "/projects"], ["About", "/about"], ["Contact", "/contact"]].map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
          <button type="button" className="icon-button" aria-label="Toggle color theme" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <Sun size={20} className="theme-sun" /><Moon size={20} className="theme-moon" />
          </button>
        </nav>
      </div>
    </header>
  );
}

export function Header() {
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem><Navigation /></ThemeProvider>;
}
