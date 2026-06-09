'use client';
import Link from 'next/link';
import { GanttChartSquare, Rocket } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { UserNav } from './user-nav';
import React from 'react';

const navItems = [
    { href: '/', icon: GanttChartSquare, label: 'Tasks' },
    { href: '/routine', icon: Rocket, label: 'Routine' },
];

const GradientIcon = ({ icon: Icon, className }: { icon: React.ElementType, className: string }) => {
  return <Icon className={className} style={{ stroke: 'url(#icon-gradient)' }} />;
};


export function BottomNav() {
    const pathname = usePathname();

    return (
        <>
            <svg width="0" height="0" style={{ position: 'absolute' }}>
                <defs>
                <linearGradient id="icon-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--accent))" />
                </linearGradient>
                </defs>
            </svg>
            <footer className="fixed bottom-0 left-0 right-0 h-20 border-t border-white/10 bg-background/30 backdrop-blur-lg md:hidden z-50">
                <nav className="flex h-full items-center justify-around max-w-lg mx-auto">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                href={item.href}
                                key={item.label}
                                className={cn(
                                    'flex flex-col items-center justify-center gap-1 w-20 h-full transition-colors',
                                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                                )}
                            >
                                {isActive ? (
                                    <GradientIcon icon={item.icon} className="h-6 w-6" />
                                ) : (
                                    <item.icon className="h-6 w-6" />
                                )}
                                <span className="text-xs font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                    <div className="flex flex-col items-center justify-center gap-1 w-20 h-full">
                    <UserNav isMobile={true} />
                    </div>
                </nav>
            </footer>
        </>
    );
}
