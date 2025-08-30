import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Wallet, 
  Tag, 
  Key, 
  Laptop, 
  Shirt, 
  Home as HomeIcon, 
  Book,
  Plug
} from "lucide-react";

export default function Sidebar() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [budget, setBudget] = useState((user && typeof user === 'object' && 'budget' in user) ? user.budget as string : "25000");
  const [apiProvider, setApiProvider] = useState((user && typeof user === 'object' && 'apiProvider' in user) ? user.apiProvider as string : "gemini");
  const [apiKey, setApiKey] = useState("");

  const updateBudgetMutation = useMutation({
    mutationFn: async (newBudget: string) => {
      await apiRequest("PATCH", "/api/budget", { budget: newBudget });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Budget updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update budget",
        variant: "destructive",
      });
    },
  });

  const updateApiConfigMutation = useMutation({
    mutationFn: async ({ provider, key }: { provider: string; key: string }) => {
      await apiRequest("PATCH", "/api/api-config", { 
        apiProvider: provider, 
        apiKey: key 
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "API configuration updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setApiKey("");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update API configuration",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (amount: number | string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  const handleBudgetUpdate = () => {
    if (!budget || Number(budget) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid budget amount",
        variant: "destructive",
      });
      return;
    }
    updateBudgetMutation.mutate(budget);
  };

  const handleApiConnect = () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "Please enter an API key",
        variant: "destructive",
      });
      return;
    }
    updateApiConfigMutation.mutate({ provider: apiProvider, key: apiKey });
  };

  const spentAmount = (user && typeof user === 'object' && 'spentAmount' in user) ? Number(user.spentAmount) : 0;
  const totalBudget = (user && typeof user === 'object' && 'budget' in user) ? Number(user.budget) : 0;
  const remainingBudget = totalBudget - spentAmount;

  return (
    <div className="lg:col-span-1 space-y-6">
      {/* Budget Management */}
      <Card data-testid="card-budget-manager">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Wallet className="text-secondary mr-2 h-5 w-5" />
            Budget Manager
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="budget-input" className="text-sm font-medium text-gray-700">
              Total Budget
            </Label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-3 text-gray-500">₹</span>
              <Input
                id="budget-input"
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="pl-8"
                placeholder="25000"
                data-testid="input-budget"
              />
            </div>
          </div>
          
          <div>
            <Label className="text-sm font-medium text-gray-700">Spent</Label>
            <div className="bg-gray-50 px-3 py-2 rounded-lg mt-1">
              <span className="text-lg font-semibold text-accent" data-testid="text-spent-amount">
                {formatCurrency(spentAmount)}
              </span>
            </div>
          </div>
          
          <div>
            <Label className="text-sm font-medium text-gray-700">Remaining</Label>
            <div className="bg-secondary/10 px-3 py-2 rounded-lg mt-1">
              <span className="text-lg font-semibold text-secondary" data-testid="text-remaining-budget">
                {formatCurrency(remainingBudget)}
              </span>
            </div>
          </div>
          
          <Button 
            onClick={handleBudgetUpdate}
            disabled={updateBudgetMutation.isPending}
            className="w-full bg-primary text-white hover:bg-blue-700"
            data-testid="button-update-budget"
          >
            {updateBudgetMutation.isPending ? "Updating..." : "Update Budget"}
          </Button>
        </CardContent>
      </Card>

      {/* Quick Categories */}
      <Card data-testid="card-categories">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Tag className="text-primary mr-2 h-5 w-5" />
            Categories
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start"
            onClick={() => {
              // TODO: Implement category filtering
              queryClient.invalidateQueries({ queryKey: ["/api/products"] });
            }}
            data-testid="button-category-electronics"
          >
            <Laptop className="mr-3 h-4 w-4 text-gray-600" />
            Electronics
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start"
            data-testid="button-category-fashion"
          >
            <Shirt className="mr-3 h-4 w-4 text-gray-600" />
            Fashion
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start"
            data-testid="button-category-home"
          >
            <HomeIcon className="mr-3 h-4 w-4 text-gray-600" />
            Home & Kitchen
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start"
            data-testid="button-category-books"
          >
            <Book className="mr-3 h-4 w-4 text-gray-600" />
            Books
          </Button>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card data-testid="card-api-config">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Key className="text-primary mr-2 h-5 w-5" />
            AI Configuration
          </CardTitle>
          <CardDescription>
            Configure your AI provider for personalized recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="api-provider" className="text-sm font-medium text-gray-700">
              API Provider
            </Label>
            <Select value={apiProvider} onValueChange={setApiProvider}>
              <SelectTrigger className="mt-1" data-testid="select-api-provider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gemini">Gemini API</SelectItem>
                <SelectItem value="openai">OpenAI GPT</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="api-key" className="text-sm font-medium text-gray-700">
              API Key
            </Label>
            <Input
              id="api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              className="mt-1"
              data-testid="input-api-key"
            />
          </div>
          
          <Button 
            onClick={handleApiConnect}
            disabled={updateApiConfigMutation.isPending}
            className="w-full bg-secondary text-white hover:bg-green-700"
            data-testid="button-connect-api"
          >
            <Plug className="mr-2 h-4 w-4" />
            {updateApiConfigMutation.isPending ? "Connecting..." : "Connect API"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
