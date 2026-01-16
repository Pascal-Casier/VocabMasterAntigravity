'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { BookOpen, Home, Library, Trophy, Moon, Sun, LogOut, Menu, X } from 'lucide-react'
import styles from './Navbar.module.css'
import Button from '../ui/Button'

export default function Navbar() {
    const pathname = usePathname()
    const { data: session } = useSession()
    const [theme, setTheme] = useState<'light' | 'dark'>('light')
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' || 'light'
        setTheme(savedTheme)
        document.documentElement.setAttribute('data-theme', savedTheme)
    }, [])

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(newTheme)
        localStorage.setItem('theme', newTheme)
        document.documentElement.setAttribute('data-theme', newTheme)
    }

    const navItems = [
        { href: '/dashboard', label: 'Tableau de bord', icon: Home },
        { href: '/dictionaries', label: 'Dictionnaires', icon: Library },
        { href: '/quiz', label: 'Quiz', icon: Trophy },
    ]

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <Link href="/dashboard" className={styles.logo}>
                    <BookOpen size={28} />
                    <span>VocabMaster</span>
                </Link>

                {/* Desktop Navigation */}
                <div className={styles.navLinks}>
                    {navItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.navLink} ${pathname === item.href ? styles.active : ''}`}
                            >
                                <Icon size={18} />
                                {item.label}
                            </Link>
                        )
                    })}
                </div>

                <div className={styles.actions}>
                    <button onClick={toggleTheme} className={styles.iconButton} title="Changer le thème">
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>

                    {session && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => signOut({ callbackUrl: '/login' })}
                        >
                            <LogOut size={18} />
                            Déconnexion
                        </Button>
                    )}

                    <button
                        className={styles.mobileMenuButton}
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className={styles.mobileMenu}>
                    {navItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.mobileNavLink} ${pathname === item.href ? styles.active : ''}`}
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <Icon size={18} />
                                {item.label}
                            </Link>
                        )
                    })}
                </div>
            )}
        </nav>
    )
}
