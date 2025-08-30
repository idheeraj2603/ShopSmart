import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  ShoppingCart as CartIcon, 
  X, 
  Plus, 
  Minus, 
  CreditCard,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ShoppingCartProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    description: string;
    price: string;
    imageUrl?: string;
  };
}

export default function ShoppingCart({ isOpen, onClose }: ShoppingCartProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: string; quantity: number }) => {
      await apiRequest("PATCH", `/api/cart/${productId}`, { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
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
        description: "Failed to update item quantity",
        variant: "destructive",
      });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("DELETE", `/api/cart/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: "Item removed from cart",
      });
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
        description: "Failed to remove item",
        variant: "destructive",
      });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/cart");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: "Cart cleared",
      });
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
        description: "Failed to clear cart",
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

  const calculateTotal = () => {
    if (!Array.isArray(cartItems)) return 0;
    return cartItems.reduce((total: number, item: CartItem) => {
      return total + (Number(item.product.price) * item.quantity);
    }, 0);
  };

  const total = calculateTotal();
  const remainingBudget = (user && typeof user === 'object' && 'budget' in user && 'spentAmount' in user) 
    ? Number(user.budget) - Number(user.spentAmount) - total : 0;

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    updateQuantityMutation.mutate({ productId, quantity: newQuantity });
  };

  const handleRemoveItem = (productId: string) => {
    removeItemMutation.mutate(productId);
  };

  const handleCheckout = () => {
    toast({
      title: "Coming Soon",
      description: "Checkout functionality will be available soon!",
    });
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={cn(
          "fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Cart Sidebar */}
      <div 
        className={cn(
          "fixed inset-y-0 right-0 w-96 bg-white shadow-xl z-50 transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        data-testid="cart-sidebar"
      >
        <div className="h-full flex flex-col">
          {/* Cart Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900" data-testid="text-cart-title">
                <CartIcon className="text-primary mr-2 h-5 w-5 inline" />
                Shopping Cart
              </h2>
              <div className="flex items-center space-x-2">
                {Array.isArray(cartItems) && cartItems.length > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => clearCartMutation.mutate()}
                    disabled={clearCartMutation.isPending}
                    data-testid="button-clear-cart"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={onClose}
                  data-testid="button-close-cart"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Cart Items */}
          <ScrollArea className="flex-1 p-6">
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
) : (!Array.isArray(cartItems) || cartItems.length === 0) ? (
              <div className="text-center text-gray-500 mt-8" data-testid="text-empty-cart">
                <CartIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Your cart is empty</p>
                <p className="text-sm">Add some products to get started!</p>
              </div>
            ) : (
              <div className="space-y-4" data-testid="cart-items">
                {Array.isArray(cartItems) && cartItems.map((item: CartItem) => (
                  <div 
                    key={item.id} 
                    className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
                    data-testid={`cart-item-${item.product.id}`}
                  >
                    {item.product.imageUrl && (
                      <img 
                        src={item.product.imageUrl} 
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                        data-testid={`img-product-${item.product.id}`}
                      />
                    )}
                    
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900" data-testid={`text-product-name-${item.product.id}`}>
                        {item.product.name}
                      </h4>
                      <p className="text-sm text-gray-600" data-testid={`text-product-description-${item.product.id}`}>
                        {item.product.description}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-semibold text-secondary" data-testid={`text-product-price-${item.product.id}`}>
                          {formatCurrency(item.product.price)}
                        </span>
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                            disabled={updateQuantityMutation.isPending}
                            data-testid={`button-decrease-${item.product.id}`}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm font-medium w-8 text-center" data-testid={`text-quantity-${item.product.id}`}>
                            {item.quantity}
                          </span>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                            disabled={updateQuantityMutation.isPending}
                            data-testid={`button-increase-${item.product.id}`}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveItem(item.product.id)}
                            disabled={removeItemMutation.isPending}
                            className="text-red-500 hover:text-red-700"
                            data-testid={`button-remove-${item.product.id}`}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Cart Footer */}
          {Array.isArray(cartItems) && cartItems.length > 0 && (
            <div className="border-t border-gray-200 p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span className="text-secondary" data-testid="text-cart-total">
                    {formatCurrency(total)}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600">
                  <p>
                    Remaining Budget: 
                    <span 
                      className={cn(
                        "font-medium ml-1",
                        remainingBudget < 0 ? "text-red-500" : "text-secondary"
                      )}
                      data-testid="text-remaining-budget"
                    >
                      {formatCurrency(remainingBudget)}
                    </span>
                  </p>
                  {remainingBudget < 0 && (
                    <p className="text-red-500 text-xs mt-1">
                      ⚠️ You are over budget by {formatCurrency(Math.abs(remainingBudget))}
                    </p>
                  )}
                </div>
                
                <Button 
                  onClick={handleCheckout}
                  disabled={remainingBudget < 0}
                  className="w-full bg-primary text-white hover:bg-blue-700"
                  data-testid="button-checkout"
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Proceed to Checkout
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
