import React from 'react';
import { useTranslation } from 'react-i18next';
import { Compass, PhoneCall, Mail } from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0b0c0f] border-t border-gray-900 mt-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-lg text-gray-200 tracking-wide">
            {t('appName')}
          </span>
        </div>
        
        {/* Middle text */}
        <div className="text-center text-sm text-gray-500 flex items-center gap-1.5 flex-wrap justify-center">
          <span>&copy; {currentYear} {t('appName')}.</span>
          <span>All rights reserved.</span>

        </div>

        {/* Contact details */}
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <a href="tel:+12345678" className="flex items-center gap-1 hover:text-orange-400 transition-colors">
            <PhoneCall className="w-3.5 h-3.5" />
            <span>+20 100 000 0000</span>
          </a>
          <a href="mailto:support@bites.com" className="flex items-center gap-1 hover:text-orange-400 transition-colors">
            <Mail className="w-3.5 h-3.5" />
            <span>support@bites.com</span>
          </a>
        </div>

      </div>
    </footer>
  );
}
