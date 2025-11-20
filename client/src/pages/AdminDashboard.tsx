import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Users, Package, Award, UserCheck, Plus, Pencil, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { User, Material, StoreItem, Request } from '@shared/schema';

export default function AdminDashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [materialDialogOpen, setMaterialDialogOpen] = useState(false);
  const [storeDialogOpen, setStoreDialogOpen] = useState(false);

  const { data: stats } = useQuery({
    queryKey: ['/api/admin/stats'],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const { data: materials } = useQuery<Material[]>({
    queryKey: ['/api/materials'],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const { data: storeItems } = useQuery<StoreItem[]>({
    queryKey: ['/api/store/items'],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) {
      toast({
        title: "Unauthorized",
        description: "Admin access required",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    }
  }, [isAuthenticated, authLoading, user, toast]);

  const createMaterialMutation = useMutation({
    mutationFn: async (data: { type: string; pointsPerKg: string; description: string }) => {
      return await apiRequest('POST', '/api/admin/materials', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/materials'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({ title: "Success", description: "Material created successfully" });
      setMaterialDialogOpen(false);
    },
  });

  const createStoreItemMutation = useMutation({
    mutationFn: async (data: { itemName: string; price: string; description: string; category: string; stock: string }) => {
      return await apiRequest('POST', '/api/admin/store-items', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/store/items'] });
      toast({ title: "Success", description: "Store item created successfully" });
      setStoreDialogOpen(false);
    },
  });

  if (authLoading || !user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">{t.common.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-admin-title">{t.admin.title}</h1>
          <p className="text-muted-foreground">
            Manage users, materials, store items, and monitor platform activity
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.admin.totalUsers}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-total-users">{stats?.totalUsers || users?.length || 0}</div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.admin.totalMaterials}</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-total-materials">{stats?.totalRequests || 0}</div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.admin.pointsDistributed}</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-points-distributed">{stats?.totalPointsDistributed || 0}</div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t.admin.activeWorkers}</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-active-workers">
                {users?.filter(u => u.role === 'worker').length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Management Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Materials Management */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>{t.admin.manageMaterials}</CardTitle>
              <Dialog open={materialDialogOpen} onOpenChange={setMaterialDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2" data-testid="button-add-material">
                    <Plus className="h-4 w-4" />
                    {t.common.add}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Material Type</DialogTitle>
                    <DialogDescription>Create a new recyclable material type</DialogDescription>
                  </DialogHeader>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      createMaterialMutation.mutate({
                        type: formData.get('type') as string,
                        pointsPerKg: formData.get('pointsPerKg') as string,
                        description: formData.get('description') as string,
                      });
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <Label htmlFor="type">Material Type</Label>
                      <Input id="type" name="type" required data-testid="input-material-type" />
                    </div>
                    <div>
                      <Label htmlFor="pointsPerKg">Points per Kg</Label>
                      <Input id="pointsPerKg" name="pointsPerKg" type="number" step="0.01" required data-testid="input-points-per-kg" />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" name="description" data-testid="input-material-description" />
                    </div>
                    <Button type="submit" className="w-full" disabled={createMaterialMutation.isPending} data-testid="button-submit-material">
                      {createMaterialMutation.isPending ? t.common.loading : t.common.add}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {materials?.map((material) => (
                  <div
                    key={material.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                    data-testid={`material-${material.id}`}
                  >
                    <div>
                      <p className="font-medium">{material.type}</p>
                      <p className="text-sm text-muted-foreground">{material.pointsPerKg} points/kg</p>
                    </div>
                  </div>
                ))}
                {!materials?.length && (
                  <p className="text-sm text-muted-foreground text-center py-8">No materials yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Store Items Management */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>{t.admin.manageStore}</CardTitle>
              <Dialog open={storeDialogOpen} onOpenChange={setStoreDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2" data-testid="button-add-store-item">
                    <Plus className="h-4 w-4" />
                    {t.common.add}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Store Item</DialogTitle>
                    <DialogDescription>Create a new eco-friendly product</DialogDescription>
                  </DialogHeader>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      createStoreItemMutation.mutate({
                        itemName: formData.get('itemName') as string,
                        price: formData.get('price') as string,
                        description: formData.get('description') as string,
                        category: formData.get('category') as string,
                        stock: formData.get('stock') as string,
                      });
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <Label htmlFor="itemName">Item Name</Label>
                      <Input id="itemName" name="itemName" required data-testid="input-item-name" />
                    </div>
                    <div>
                      <Label htmlFor="price">Price (Points)</Label>
                      <Input id="price" name="price" type="number" required data-testid="input-item-price" />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Input id="category" name="category" required data-testid="input-item-category" />
                    </div>
                    <div>
                      <Label htmlFor="stock">Stock</Label>
                      <Input id="stock" name="stock" type="number" required data-testid="input-item-stock" />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" name="description" data-testid="input-item-description" />
                    </div>
                    <Button type="submit" className="w-full" disabled={createStoreItemMutation.isPending} data-testid="button-submit-store-item">
                      {createStoreItemMutation.isPending ? t.common.loading : t.common.add}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {storeItems?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                    data-testid={`store-item-${item.id}`}
                  >
                    <div>
                      <p className="font-medium">{item.itemName}</p>
                      <p className="text-sm text-muted-foreground">{item.price} points • Stock: {item.stock}</p>
                    </div>
                  </div>
                ))}
                {!storeItems?.length && (
                  <p className="text-sm text-muted-foreground text-center py-8">No store items yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
