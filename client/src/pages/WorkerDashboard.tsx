import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { CheckCircle, Clock, MapPin, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function WorkerDashboard() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token') || '';
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    loadRequests();
  }, [token]);

  async function loadRequests() {
    try {
      setLoading(true);
      const res = await fetch('/api/worker/requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setRequests(data || []);
      } else {
        console.error(data);
        toast({
          title: language === 'ar' ? 'خطأ' : 'Error',
          description: data.message || (language === 'ar' ? 'فشل تحميل الطلبات' : 'Failed to load requests'),
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error loading requests:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'حدث خطأ في التحميل' : 'An error occurred',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleAcceptRequest(requestId: string) {
    try {
      const res = await fetch(`/api/worker/requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'in_progress' })
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: language === 'ar' ? 'تم القبول' : 'Accepted',
          description: language === 'ar' ? 'تم قبول الطلب بنجاح' : 'Request accepted successfully'
        });
        loadRequests();
      } else {
        toast({
          title: language === 'ar' ? 'خطأ' : 'Error',
          description: data.message || (language === 'ar' ? 'فشل قبول الطلب' : 'Failed to accept request'),
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error accepting request:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'حدث خطأ' : 'An error occurred',
        variant: 'destructive'
      });
    }
  }

  async function handleCompleteRequest(requestId: string) {
    try {
      const res = await fetch(`/api/worker/requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'completed' })
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: language === 'ar' ? 'مكتمل' : 'Completed',
          description: language === 'ar' ? 'تم إكمال الطلب بنجاح' : 'Request completed successfully'
        });
        loadRequests();
      } else {
        toast({
          title: language === 'ar' ? 'خطأ' : 'Error',
          description: data.message || (language === 'ar' ? 'فشل إكمال الطلب' : 'Failed to complete request'),
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error completing request:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'حدث خطأ' : 'An error occurred',
        variant: 'destructive'
      });
    }
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const inProgressRequests = requests.filter(r => r.status === 'in_progress');
  const completedRequests = requests.filter(r => r.status === 'completed');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            {language === 'ar' ? 'لوحة تحكم العامل' : 'Worker Dashboard'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'ar' ? 'مرحباً ' + (user?.firstName || 'عامل') : 'Welcome ' + (user?.firstName || 'Worker')}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-4">
              <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-muted-foreground">
                {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Pending Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-yellow-500" />
                  {language === 'ar' ? 'الطلبات المعلقة' : 'Pending Requests'}
                  <span className="text-sm font-normal text-muted-foreground ml-2">
                    ({pendingRequests.length})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingRequests.length === 0 ? (
                  <p className="text-muted-foreground">
                    {language === 'ar' ? 'لا توجد طلبات معلقة' : 'No pending requests'}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {pendingRequests.map(req => (
                      <Card key={req.id} className="bg-muted/50">
                        <CardContent className="pt-6">
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'نوع المادة' : 'Material Type'}
                                </p>
                                <p className="font-semibold">{req.material?.type || 'Unknown'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'الوزن' : 'Weight'}
                                </p>
                                <p className="font-semibold">{req.weight} kg</p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-sm text-muted-foreground flex items-center gap-2">
                                  <MapPin className="h-4 w-4" />
                                  {language === 'ar' ? 'العنوان' : 'Address'}
                                </p>
                                <p className="font-semibold">{req.address}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'المستخدم' : 'User'}
                                </p>
                                <p className="font-semibold">{req.user?.firstName} {req.user?.lastName}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                                </p>
                                <p className="font-semibold text-sm">{req.user?.email}</p>
                              </div>
                            </div>
                            <Button
                              onClick={() => handleAcceptRequest(req.id)}
                              className="w-full"
                            >
                              {language === 'ar' ? 'قبول الطلب' : 'Accept Request'}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* In Progress Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-blue-500" />
                  {language === 'ar' ? 'الطلبات قيد المعالجة' : 'In Progress Requests'}
                  <span className="text-sm font-normal text-muted-foreground ml-2">
                    ({inProgressRequests.length})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {inProgressRequests.length === 0 ? (
                  <p className="text-muted-foreground">
                    {language === 'ar' ? 'لا توجد طلبات قيد المعالجة' : 'No in-progress requests'}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {inProgressRequests.map(req => (
                      <Card key={req.id} className="bg-muted/50">
                        <CardContent className="pt-6">
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'نوع المادة' : 'Material Type'}
                                </p>
                                <p className="font-semibold">{req.material?.type || 'Unknown'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'الوزن' : 'Weight'}
                                </p>
                                <p className="font-semibold">{req.weight} kg</p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-sm text-muted-foreground flex items-center gap-2">
                                  <MapPin className="h-4 w-4" />
                                  {language === 'ar' ? 'العنوان' : 'Address'}
                                </p>
                                <p className="font-semibold">{req.address}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'المستخدم' : 'User'}
                                </p>
                                <p className="font-semibold">{req.user?.firstName} {req.user?.lastName}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                                </p>
                                <p className="font-semibold text-sm">{req.user?.email}</p>
                              </div>
                            </div>
                            <Button
                              onClick={() => handleCompleteRequest(req.id)}
                              className="w-full bg-green-600 hover:bg-green-700"
                            >
                              {language === 'ar' ? 'إكمال الطلب' : 'Complete Request'}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Completed Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  {language === 'ar' ? 'الطلبات المكتملة' : 'Completed Requests'}
                  <span className="text-sm font-normal text-muted-foreground ml-2">
                    ({completedRequests.length})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {completedRequests.length === 0 ? (
                  <p className="text-muted-foreground">
                    {language === 'ar' ? 'لا توجد طلبات مكتملة' : 'No completed requests'}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {completedRequests.map(req => (
                      <Card key={req.id} className="bg-muted/50">
                        <CardContent className="pt-6">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {language === 'ar' ? 'نوع المادة' : 'Material Type'}
                              </p>
                              <p className="font-semibold">{req.material?.type || 'Unknown'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {language === 'ar' ? 'الوزن' : 'Weight'}
                              </p>
                              <p className="font-semibold">{req.weight} kg</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {language === 'ar' ? 'النقاط الممنوحة' : 'Points Awarded'}
                              </p>
                              <p className="font-semibold text-green-600">{req.pointsAwarded || 0}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {language === 'ar' ? 'التاريخ' : 'Date'}
                              </p>
                              <p className="font-semibold text-sm">
                                {new Date(req.updatedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
