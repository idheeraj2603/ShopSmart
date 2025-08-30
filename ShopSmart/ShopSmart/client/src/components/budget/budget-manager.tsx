import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Wallet, 
  TrendingUp, 
  AlertTriangle,
  Target,
  DollarSign
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BudgetManagerProps {
  className?: string;
  showProgress?: boolean;
  compact?: boolean;
}

export default function BudgetManager({ 
  className, 
  showProgress = true, 
  compact = false 
}: BudgetManagerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [budget, setBudget] = useState((user && typeof user === 'object' && 'budget' in user) ? user.budget as string : "25000");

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

  const spentAmount = (user && typeof user === 'object' && 'spentAmount' in user) ? Number(user.spentAmount) : 0;
  const totalBudget = (user && typeof user === 'object' && 'budget' in user) ? Number(user.budget) : 0;
  const remainingBudget = totalBudget - spentAmount;
  const spentPercentage = totalBudget > 0 ? (spentAmount / totalBudget) * 100 : 0;

  const getBudgetStatus = () => {
    if (spentPercentage >= 90) return { status: 'critical', color: 'text-red-600', bgColor: 'bg-red-100' };
    if (spentPercentage >= 75) return { status: 'warning', color: 'text-amber-600', bgColor: 'bg-amber-100' };
    return { status: 'good', color: 'text-green-600', bgColor: 'bg-green-100' };
  };

  const budgetStatus = getBudgetStatus();

  if (compact) {
    return (
      <div className={cn("flex items-center space-x-4", className)} data-testid="budget-manager-compact">
        <div className="flex items-center bg-secondary/10 px-3 py-2 rounded-lg">
          <Wallet className="text-secondary mr-2 h-4 w-4" />
          <div className="text-right">
            <div className="text-sm font-medium text-secondary" data-testid="text-remaining-budget-compact">
              {formatCurrency(remainingBudget)}
            </div>
            <div className="text-xs text-gray-500">remaining</div>
          </div>
        </div>
        
        {spentPercentage >= 75 && (
          <div className={cn("flex items-center px-2 py-1 rounded", budgetStatus.bgColor)}>
            <AlertTriangle className={cn("h-3 w-3 mr-1", budgetStatus.color)} />
            <span className={cn("text-xs font-medium", budgetStatus.color)}>
              {spentPercentage >= 90 ? "Budget Critical" : "Budget Warning"}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className={className} data-testid="budget-manager-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Wallet className="text-secondary mr-2 h-5 w-5" />
            Budget Manager
          </div>
          {budgetStatus.status === 'critical' && (
            <AlertTriangle className="h-5 w-5 text-red-500" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Budget Input */}
        <div>
          <Label htmlFor="budget-input" className="text-sm font-medium text-gray-700 mb-2 block">
            Total Budget
          </Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <Input
              id="budget-input"
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="pl-9"
              placeholder="25000"
              data-testid="input-total-budget"
            />
          </div>
        </div>

        {/* Budget Progress */}
        {showProgress && totalBudget > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Budget Usage</span>
              <span className={cn("font-medium", budgetStatus.color)}>
                {spentPercentage.toFixed(1)}%
              </span>
            </div>
            <Progress 
              value={spentPercentage} 
              className="h-2"
              data-testid="progress-budget-usage"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>₹0</span>
              <span>{formatCurrency(totalBudget)}</span>
            </div>
          </div>
        )}
        
        {/* Budget Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-gray-700">Spent</Label>
            <div className="bg-red-50 px-3 py-2 rounded-lg mt-1 border border-red-100">
              <span className="text-lg font-semibold text-red-600" data-testid="text-spent-amount">
                {formatCurrency(spentAmount)}
              </span>
            </div>
          </div>
          
          <div>
            <Label className="text-sm font-medium text-gray-700">Remaining</Label>
            <div className={cn(
              "px-3 py-2 rounded-lg mt-1 border",
              remainingBudget < 0 
                ? "bg-red-50 border-red-100" 
                : "bg-green-50 border-green-100"
            )}>
              <span className={cn(
                "text-lg font-semibold",
                remainingBudget < 0 ? "text-red-600" : "text-green-600"
              )} data-testid="text-remaining-budget">
                {formatCurrency(remainingBudget)}
              </span>
            </div>
          </div>
        </div>

        {/* Budget Status Alert */}
        {spentPercentage >= 75 && (
          <div className={cn(
            "flex items-center p-3 rounded-lg border",
            budgetStatus.status === 'critical' 
              ? "bg-red-50 border-red-200" 
              : "bg-amber-50 border-amber-200"
          )} data-testid="alert-budget-status">
            <AlertTriangle className={cn(
              "h-4 w-4 mr-2",
              budgetStatus.status === 'critical' ? "text-red-500" : "text-amber-500"
            )} />
            <div className="text-sm">
              <p className={cn(
                "font-medium",
                budgetStatus.status === 'critical' ? "text-red-800" : "text-amber-800"
              )}>
                {budgetStatus.status === 'critical' ? "Budget Exceeded!" : "Budget Warning"}
              </p>
              <p className={cn(
                "text-xs",
                budgetStatus.status === 'critical' ? "text-red-600" : "text-amber-600"
              )}>
                {budgetStatus.status === 'critical' 
                  ? "You have exceeded your budget limit. Consider adjusting your spending."
                  : "You're approaching your budget limit. Shop carefully."
                }
              </p>
            </div>
          </div>
        )}

        {/* Budget Goals */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-600">
              <Target className="h-4 w-4 mr-1" />
              Savings Goal
            </div>
            <span className="font-medium text-green-600">
              {formatCurrency(Math.max(0, remainingBudget))}
            </span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              Spending Rate
            </div>
            <span className={cn(
              "font-medium",
              spentPercentage > 50 ? "text-red-600" : "text-green-600"
            )}>
              {spentPercentage > 0 ? `${spentPercentage.toFixed(1)}%` : "0%"}
            </span>
          </div>
        </div>
        
        {/* Update Button */}
        <Button 
          onClick={handleBudgetUpdate}
          disabled={updateBudgetMutation.isPending}
          className="w-full bg-primary text-white hover:bg-blue-700"
          data-testid="button-update-budget"
        >
          {updateBudgetMutation.isPending ? "Updating..." : "Update Budget"}
        </Button>

        {/* Quick Budget Actions */}
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              const newBudget = String(Number(budget) + 5000);
              setBudget(newBudget);
              updateBudgetMutation.mutate(newBudget);
            }}
            disabled={updateBudgetMutation.isPending}
            className="flex-1 text-xs"
            data-testid="button-increase-budget"
          >
            +₹5K
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              const newBudget = String(Math.max(1000, Number(budget) - 5000));
              setBudget(newBudget);
              updateBudgetMutation.mutate(newBudget);
            }}
            disabled={updateBudgetMutation.isPending}
            className="flex-1 text-xs"
            data-testid="button-decrease-budget"
          >
            -₹5K
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
