import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [, setLocation] = useLocation();
  const { language } = useLanguage();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError(language === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setLocation('/');
      } else {
        setError(data.message || (language === 'ar' ? 'فشل التسجيل' : 'Registration failed'));
      }
    } catch (err) {
      setError(language === 'ar' ? 'حدث خطأ. يرجى المحاولة مرة أخرى.' : 'An error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4 ${language === 'ar' ? 'rtl' : 'ltr'}`}>
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Leaf className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-bold">EcoPoints</h1>
          </div>
        </div>

        {/* Register Card */}
        <Card className="shadow-lg">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl">
              {language === 'ar' ? 'إنشاء حساب' : 'Create Account'}
            </CardTitle>
            <CardDescription>
              {language === 'ar'
                ? 'انضم إلينا وابدأ رحلتك نحو الاستدامة'
                : 'Join us and start your sustainability journey'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Message */}
              {error && (
                <div className="flex gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              {/* First Name Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'ar' ? 'الاسم الأول' : 'First Name'}
                </label>
                <Input
                  type="text"
                  placeholder={language === 'ar' ? 'أحمد' : 'John'}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Last Name Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'ar' ? 'الاسم الأخير' : 'Last Name'}
                </label>
                <Input
                  type="text"
                  placeholder={language === 'ar' ? 'محمد' : 'Doe'}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'ar' ? 'كلمة المرور' : 'Password'}
                </label>
                <Input
                  type="password"
                  placeholder={language === 'ar' ? '••••••••' : '••••••••'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Confirm Password Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                </label>
                <Input
                  type="password"
                  placeholder={language === 'ar' ? '••••••••' : '••••••••'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading
                  ? (language === 'ar' ? 'جاري الإنشاء...' : 'Creating account...')
                  : (language === 'ar' ? 'إنشاء حساب' : 'Create Account')}
              </Button>
            </form>

            {/* Sign In Link */}
            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">
                {language === 'ar' ? 'هل لديك حساب بالفعل؟ ' : 'Already have an account? '}
              </span>
              <Link href="/login">
                <a className="font-medium text-primary hover:underline">
                  {language === 'ar' ? 'تسجيل الدخول' : 'Sign in'}
                </a>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Footer Text */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          {language === 'ar'
            ? 'بإنشاء حساب، أنت توافق على شروط الخدمة'
            : 'By creating an account, you agree to our Terms of Service'}
        </p>
      </div>
    </div>
  );
}
