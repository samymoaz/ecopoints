import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Package, ShoppingBag, Plus, Calendar, MapPin } from 'lucide-react';
import { Link } from 'wouter';
import type { Request, BasketItem, StoreItem, Material } from '@shared/schema';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

type RequestWithDetails = Request & {
  material: Material;
};

type BasketItemWithDetails = BasketItem & {
  storeItem: StoreItem;
};

export default function UserProfile() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const { data: requests, isLoading: requestsLoading } = useQuery<RequestWithDetails[]>({
    queryKey: ['/api/requests/my'],
    enabled: isAuthenticated,
  });

  const { data: basketItems, isLoading: basketLoading } = useQuery<BasketItemWithDetails[]>({
    queryKey: ['/api/basket'],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">{t.common.loading}</p>
        </div>
      </div>
    );
  }

  const pendingRequests = requests?.filter(r => r.status === 'pending').length || 0;
  const completedRequests = requests?.filter(r => r.status === 'completed').length || 0;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-profile-title">
            {t.dashboard.welcome}, {user.firstName || user.email}!
          </h1>
          <p className="text-muted-foreground">
            Track your eco-points and recycling activity
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.dashboard.totalPoints}</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary" data-testid="text-user-points">{user.points || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Eco Points earned</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.dashboard.pendingRequests}</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-pending-requests">{pendingRequests}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting collection</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.dashboard.completedRequests}</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-completed-requests">{completedRequests}</div>
              <p className="text-xs text-muted-foreground mt-1">Successfully recycled</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Plus className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{t.submitMaterial.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Submit recyclable materials and earn eco-points
                  </p>
                  <Button asChild data-testid="button-submit-material">
                    <Link href="/submit">
                      <a className="gap-2">
                        <Plus className="h-4 w-4" />
                        Submit Now
                      </a>
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{t.store.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Browse eco-friendly products with your points
                  </p>
                  <Button variant="outline" asChild data-testid="button-browse-store">
                    <Link href="/store">
                      <a className="gap-2">
                        <ShoppingBag className="h-4 w-4" />
                        Browse Store
                      </a>
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* My Submissions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{t.profile.submissions}</CardTitle>
          </CardHeader>
          <CardContent>
            {requestsLoading ? (
              <div className="text-center py-8 text-muted-foreground">{t.common.loading}</div>
            ) : requests && requests.length > 0 ? (
              <div className="space-y-4">
                {requests.slice(0, 5).map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                    data-testid={`request-${request.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{request.material.type}</p>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Package className="h-3 w-3" />
                            {request.weight} kg
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(request.createdAt!).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          request.status === 'completed'
                            ? 'bg-primary/10 text-primary'
                            : request.status === 'in_progress'
                            ? 'bg-blue-500/10 text-blue-500'
                            : 'bg-yellow-500/10 text-yellow-600'
                        }`}
                        data-testid={`status-${request.id}`}
                      >
                        {request.status === 'completed' ? 'Completed' : request.status === 'in_progress' ? 'In Progress' : 'Pending'}
                      </span>
                      {request.status === 'completed' && request.pointsAwarded && (
                        <span className="text-sm font-medium text-primary">
                          +{request.pointsAwarded} pts
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-4">No submissions yet</p>
                <Button asChild data-testid="button-submit-first">
                  <Link href="/submit">
                    <a>Submit Your First Material</a>
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Basket */}
        <Card>
          <CardHeader>
            <CardTitle>{t.profile.basket}</CardTitle>
          </CardHeader>
          <CardContent>
            {basketLoading ? (
              <div className="text-center py-8 text-muted-foreground">{t.common.loading}</div>
            ) : basketItems && basketItems.length > 0 ? (
              <div className="space-y-4">
                {basketItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                    data-testid={`basket-item-${item.id}`}
                  >
                    <div className="flex items-center gap-4">
                      {item.storeItem.imageUrl && (
                        <img
                          src={item.storeItem.imageUrl}
                          alt={item.storeItem.itemName}
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium">{item.storeItem.itemName}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-primary">{item.storeItem.price * item.quantity} points</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-4">Your basket is empty</p>
                <Button variant="outline" asChild data-testid="button-browse-store-empty">
                  <Link href="/store">
                    <a>Browse Store</a>
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
