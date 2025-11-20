import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingBag, Award, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { StoreItem } from '@shared/schema';

export default function Store() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const { data: storeItems, isLoading } = useQuery<StoreItem[]>({
    queryKey: ['/api/store/items'],
  });

  const addToBasketMutation = useMutation({
    mutationFn: async (storeItemId: string) => {
      return await apiRequest('POST', '/api/basket', { storeItemId, quantity: 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/basket'] });
      toast({ title: "Success", description: "Item added to basket" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Please log in to add items to basket",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl lg:text-4xl font-bold mb-4" data-testid="text-store-title">
            {t.store.title}
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t.store.subtitle}
          </p>
        </div>

        {isAuthenticated && (
          <div className="mb-8 text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-6">
                <div className="flex items-center justify-center gap-4">
                  <Award className="h-8 w-8 text-primary" />
                  <div className="text-left">
                    <p className="text-sm text-muted-foreground">Your Balance</p>
                    <p className="text-2xl font-bold text-primary" data-testid="text-user-balance">
                      {user?.points || 0} {t.store.points}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Store Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">{t.common.loading}</p>
          </div>
        ) : storeItems && storeItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {storeItems.map((item) => (
              <Card key={item.id} className="hover-elevate flex flex-col" data-testid={`store-item-${item.id}`}>
                <CardHeader className="p-0">
                  <div className="aspect-square bg-muted rounded-t-xl flex items-center justify-center">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.itemName}
                        className="w-full h-full object-cover rounded-t-xl"
                      />
                    ) : (
                      <ShoppingBag className="h-20 w-20 text-muted-foreground opacity-50" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CardTitle className="text-lg line-clamp-2">{item.itemName}</CardTitle>
                    {item.stock > 0 ? (
                      <Badge variant="default" className="shrink-0">{t.store.inStock}</Badge>
                    ) : (
                      <Badge variant="secondary" className="shrink-0">{t.store.outOfStock}</Badge>
                    )}
                  </div>
                  {item.category && (
                    <p className="text-sm text-muted-foreground mb-2">{item.category}</p>
                  )}
                  {item.description && (
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3 flex-1">
                      {item.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between mt-auto pt-4 border-t">
                    <div className="flex items-center gap-1">
                      <Award className="h-5 w-5 text-primary" />
                      <span className="text-xl font-bold text-primary">{item.price}</span>
                      <span className="text-sm text-muted-foreground">{t.store.points}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button
                    className="w-full gap-2"
                    onClick={() => addToBasketMutation.mutate(item.id)}
                    disabled={item.stock === 0 || addToBasketMutation.isPending || !isAuthenticated}
                    data-testid={`button-add-to-basket-${item.id}`}
                  >
                    <Plus className="h-4 w-4" />
                    {item.stock === 0 ? t.store.outOfStock : t.store.addToBasket}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <ShoppingBag className="h-20 w-20 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-xl text-muted-foreground mb-2">No items available yet</p>
            <p className="text-sm text-muted-foreground">Check back soon for eco-friendly products</p>
          </div>
        )}

        {!isAuthenticated && storeItems && storeItems.length > 0 && (
          <div className="mt-12 text-center">
            <Card className="max-w-md mx-auto border-primary/50">
              <CardContent className="p-8">
                <Award className="h-12 w-12 mx-auto mb-4 text-primary" />
                <h3 className="text-xl font-semibold mb-2">Start Earning Points</h3>
                <p className="text-muted-foreground mb-6">
                  Log in to add items to your basket and start recycling to earn eco-points
                </p>
                <Button asChild size="lg" data-testid="button-login-store">
                  <a href="/api/login">Get Started</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
