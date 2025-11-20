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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Package, Award, MapPin, Weight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useLocation } from 'wouter';
import type { Material } from '@shared/schema';

export default function SubmitMaterial() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [address, setAddress] = useState<string>('');

  const { data: materials, isLoading } = useQuery<Material[]>({
    queryKey: ['/api/materials'],
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const submitMutation = useMutation({
    mutationFn: async (data: { materialId: string; weight: string; address: string }) => {
      return await apiRequest('POST', '/api/requests', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/requests/my'] });
      toast({
        title: "Success",
        description: "Material submission created successfully! A worker will collect it soon.",
      });
      setLocation('/profile');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit material",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialId || !weight || !address) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate({
      materialId: selectedMaterialId,
      weight,
      address,
    });
  };

  const selectedMaterial = materials?.find(m => m.id === selectedMaterialId);
  const estimatedPoints = selectedMaterial && weight
    ? Math.floor(parseFloat(weight) * parseFloat(selectedMaterial.pointsPerKg))
    : 0;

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

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-submit-title">
              {t.submitMaterial.title}
            </h1>
            <p className="text-muted-foreground">
              Fill in the details below and a worker will collect your materials
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Form */}
            <Card>
              <CardHeader>
                <CardTitle>Material Details</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="materialType">{t.submitMaterial.materialType}</Label>
                    <Select
                      value={selectedMaterialId}
                      onValueChange={setSelectedMaterialId}
                    >
                      <SelectTrigger id="materialType" data-testid="select-material-type">
                        <SelectValue placeholder="Select material type" />
                      </SelectTrigger>
                      <SelectContent>
                        {materials?.map((material) => (
                          <SelectItem key={material.id} value={material.id}>
                            {material.type} ({material.pointsPerKg} pts/kg)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="weight">{t.submitMaterial.weight}</Label>
                    <div className="relative">
                      <Weight className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="weight"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="Enter weight in kilograms"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="pl-10"
                        data-testid="input-weight"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">{t.submitMaterial.address}</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Textarea
                        id="address"
                        placeholder="Enter your pickup address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        rows={3}
                        className="pl-10"
                        data-testid="input-address"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2"
                    disabled={submitMutation.isPending || !selectedMaterialId || !weight || !address}
                    data-testid="button-submit-request"
                  >
                    <Package className="h-4 w-4" />
                    {submitMutation.isPending ? t.common.loading : t.submitMaterial.submit}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Preview */}
            <div className="space-y-6">
              <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" />
                    {t.submitMaterial.estimatedPoints}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <div className="text-6xl font-bold text-primary mb-2" data-testid="text-estimated-points">
                      {estimatedPoints}
                    </div>
                    <p className="text-lg text-muted-foreground">Eco Points</p>
                    {selectedMaterial && weight && (
                      <p className="text-sm text-muted-foreground mt-4">
                        {weight} kg × {selectedMaterial.pointsPerKg} points/kg
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {selectedMaterial && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t.submitMaterial.preview}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Package className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-lg">{selectedMaterial.type}</p>
                        {selectedMaterial.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {selectedMaterial.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {weight && (
                      <div className="pt-4 border-t space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Weight:</span>
                          <span className="font-medium">{weight} kg</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Rate:</span>
                          <span className="font-medium">{selectedMaterial.pointsPerKg} pts/kg</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t">
                          <span className="font-semibold">Total Points:</span>
                          <span className="font-semibold text-primary">{estimatedPoints} pts</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="bg-muted/50">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3">What happens next?</h3>
                  <ol className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">1.</span>
                      <span>Your request will be visible to nearby workers</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">2.</span>
                      <span>A worker will accept and collect your materials</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">3.</span>
                      <span>Once completed, you'll automatically receive eco-points</span>
                    </li>
                  </ol>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
