import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Recycle, Truck, Award, Leaf, Package, Users } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function Landing() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 min-h-[600px] flex items-center">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMjIiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PHBhdGggZD0iTTM2IDE2djI4SDE2VjE2aDIwem0tMiAySDE4djI0aDMwVjE4SDM0eiIvPjwvZz48L2c+PC9zdmc+')] opacity-40"></div>
        
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Leaf className="h-4 w-4" />
                <span>{t.hero.trustBadge}</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight" data-testid="text-hero-title">
                {t.hero.title}
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-xl" data-testid="text-hero-subtitle">
                {t.hero.description}
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="gap-2" asChild data-testid="button-get-started">
                  <a href="/login">
                    {t.hero.getStarted}
                    <ArrowRight className="h-5 w-5" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild data-testid="button-learn-more">
                  <a href="#how-it-works">{t.hero.learnMore}</a>
                </Button>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="hidden lg:flex items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full blur-3xl"></div>
                <div className="relative grid grid-cols-2 gap-4">
                  <Card className="hover-elevate">
                    <CardContent className="p-6 text-center">
                      <Recycle className="h-12 w-12 mx-auto mb-2 text-primary" />
                      <p className="text-sm font-medium">Recycle</p>
                    </CardContent>
                  </Card>
                  <Card className="hover-elevate mt-8">
                    <CardContent className="p-6 text-center">
                      <Award className="h-12 w-12 mx-auto mb-2 text-primary" />
                      <p className="text-sm font-medium">Earn Points</p>
                    </CardContent>
                  </Card>
                  <Card className="hover-elevate">
                    <CardContent className="p-6 text-center">
                      <Truck className="h-12 w-12 mx-auto mb-2 text-primary" />
                      <p className="text-sm font-medium">Collect</p>
                    </CardContent>
                  </Card>
                  <Card className="hover-elevate mt-8">
                    <CardContent className="p-6 text-center">
                      <Leaf className="h-12 w-12 mx-auto mb-2 text-primary" />
                      <p className="text-sm font-medium">Impact</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4" data-testid="text-how-it-works-title">
              {t.howItWorks.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="relative">
              <Card className="hover-elevate h-full">
                <CardContent className="p-8 text-center space-y-4">
                  <div className="flex items-center justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                      1
                    </div>
                  </div>
                  <Package className="h-12 w-12 mx-auto text-primary" />
                  <h3 className="text-xl font-semibold">{t.howItWorks.step1Title}</h3>
                  <p className="text-muted-foreground">{t.howItWorks.step1Desc}</p>
                </CardContent>
              </Card>
              <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-border"></div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <Card className="hover-elevate h-full">
                <CardContent className="p-8 text-center space-y-4">
                  <div className="flex items-center justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                      2
                    </div>
                  </div>
                  <Truck className="h-12 w-12 mx-auto text-primary" />
                  <h3 className="text-xl font-semibold">{t.howItWorks.step2Title}</h3>
                  <p className="text-muted-foreground">{t.howItWorks.step2Desc}</p>
                </CardContent>
              </Card>
              <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-border"></div>
            </div>

            {/* Step 3 */}
            <Card className="hover-elevate h-full">
              <CardContent className="p-8 text-center space-y-4">
                <div className="flex items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                    3
                  </div>
                </div>
                <Award className="h-12 w-12 mx-auto text-primary" />
                <h3 className="text-xl font-semibold">{t.howItWorks.step3Title}</h3>
                <p className="text-muted-foreground">{t.howItWorks.step3Desc}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to make a difference?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of eco-warriors and start earning points today
          </p>
          <Button size="lg" variant="secondary" className="gap-2" asChild data-testid="button-cta-join">
            <a href="/api/login">
              {t.hero.getStarted}
              <ArrowRight className="h-5 w-5" />
            </a>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
