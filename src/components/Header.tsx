'use client';

import Link from 'next/link';

export function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <Link href="/" className="logo">
          <span className="logo-icon">💰</span>
          <span className="logo-text">LUCKY 5</span>
        </Link>
        
        <nav className="nav">
          <Link href="/" className="nav-link">
            Play Now
          </Link>
          <Link href="/#how-to-play" className="nav-link">
            How to Play
          </Link>
          <Link href="/admin" className="nav-link admin-link">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
