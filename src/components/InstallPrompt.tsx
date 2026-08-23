'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

export default function InstallPrompt() {
    const [eventInstall, setEventInstall] = useState<BeforeInstallPromptEvent | null>(null);
    const [visible, setVisible] = useState(false);
    
    useEffect(() => {
        const handler = (event: Event) => { 
            event.preventDefault(); 
            (window as any).deferredPrompt = event;
            setEventInstall(event as BeforeInstallPromptEvent); 
            setVisible(localStorage.getItem('elios_install_dismissed') !== '1'); 
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    if (!visible || !eventInstall) return null;

    const handleInstall = async () => { 
        await eventInstall.prompt(); 
        const choice = await eventInstall.userChoice; 
        if (choice.outcome === 'accepted') {
            setVisible(false);
            (window as any).deferredPrompt = null;
        }
    };
    
    const handleClose = () => { 
        localStorage.setItem('elios_install_dismissed', '1'); 
        setVisible(false); 
    };

    return (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:w-96 z-50 bg-slate-900 text-white rounded-2xl shadow-2xl p-4 flex items-center gap-3">
            <Download className="h-5 w-5 text-amber-400 shrink-0" />
            <div className="flex-1">
                <strong className="text-sm">Instale o ELIOS</strong>
                <p className="text-xs text-slate-300 mt-1">Crie um atalho rápido para acessar a plataforma.</p>
            </div>
            <button onClick={handleInstall} className="bg-amber-500 hover:bg-amber-600 rounded-lg px-3 py-2 text-xs font-bold transition-colors">
                Instalar
            </button>
            <button onClick={handleClose} aria-label="Fechar" className="text-slate-400 hover:text-white p-1">
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}
