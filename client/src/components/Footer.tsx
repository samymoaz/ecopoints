import { useLanguage } from '@/contexts/LanguageContext';
import { Leaf } from 'lucide-react';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t bg-card mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Leaf className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold">{t.nav.logo}</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm">
              {t.footer.tagline}
            </p>
          </div>

          {/* Links Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">{t.footer.about}</h3>
            <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">
                {t.footer.contact}
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                {t.footer.privacy}
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                {t.footer.terms}
              </a>
            </nav>
          </div>

          {/* Environmental Message */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Our Impact</h3>
            <p className="text-sm text-muted-foreground">
              Every kilogram recycled makes a difference. Join us in creating a cleaner, greener future for generations to come.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} EcoPoints. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
