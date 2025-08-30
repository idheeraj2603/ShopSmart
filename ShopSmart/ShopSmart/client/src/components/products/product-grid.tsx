import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Star, ShoppingCart } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  originalPrice?: string;
  category: string;
  imageUrl?: string;
  featured: boolean;
}

export default function ProductGrid() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: featuredProducts = [], isLoading } = useQuery({
    queryKey: ["/api/products", { featured: true }],
    queryFn: async () => {
      const response = await fetch("/api/products?featured=true");
      return response.json();
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("POST", "/api/cart", { productId, quantity: 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: "Item added to cart",
      });
    },
    onError: (error: any) => {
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
      
      // Handle budget error
      if (error.message.includes("budget")) {
        toast({
          title: "Budget Exceeded",
          description: "This item exceeds your remaining budget",
          variant: "destructive",
        });
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to add item to cart",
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

  const calculateDiscount = (originalPrice: string, currentPrice: string) => {
    const original = Number(originalPrice);
    const current = Number(currentPrice);
    const discount = ((original - current) / original) * 100;
    return Math.round(discount);
  };

  const isWithinBudget = (price: string) => {
    if (!user || typeof user !== 'object' || !('budget' in user) || !('spentAmount' in user)) return false;
    const remainingBudget = Number(user.budget) - Number(user.spentAmount);
    return Number(price) <= remainingBudget;
  };

  if (isLoading) {
    return (
      <div className="mt-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            <Star className="text-accent mr-2 h-6 w-6 inline" />
            Recommended for You
          </h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-gray-200 rounded-t-xl"></div>
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-3"></div>
                <div className="flex justify-between items-center">
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                  <div className="h-8 bg-gray-200 rounded w-24"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8" data-testid="product-grid">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900" data-testid="text-section-title">
          <Star className="text-accent mr-2 h-6 w-6 inline" />
          Recommended for You
        </h2>
        <Button variant="ghost" className="text-primary hover:text-blue-700" data-testid="button-view-all">
          View All
        </Button>
      </div>
      
      {featuredProducts.length === 0 ? (
        <div className="text-center text-gray-500 py-12" data-testid="text-no-products">
          <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No featured products available</p>
          <p className="text-sm">Check back later for new recommendations!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product: Product) => {
            const withinBudget = isWithinBudget(product.price);
            const hasDiscount = product.originalPrice && Number(product.originalPrice) > Number(product.price);
            const discountPercent = hasDiscount ? calculateDiscount(product.originalPrice!, product.price) : 0;

            return (
              <Card 
                key={product.id} 
                className="overflow-hidden hover:shadow-lg transition-shadow"
                data-testid={`product-card-${product.id}`}
              >
                {product.imageUrl && (
                  <div className="relative">
                    <img 
                      src={product.imageUrl} 
                      alt={product.name}
                      className="w-full h-48 object-cover"
                      data-testid={`img-product-${product.id}`}
                    />
                    {hasDiscount && (
                      <div className="absolute top-2 left-2 bg-accent text-white px-2 py-1 rounded text-xs font-medium">
                        {discountPercent}% OFF
                      </div>
                    )}
                    {!withinBudget && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
                        Over Budget
                      </div>
                    )}
                  </div>
                )}
                
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2" data-testid={`text-product-name-${product.id}`}>
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3" data-testid={`text-product-description-${product.id}`}>
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span 
                        className="text-lg font-bold text-secondary"
                        data-testid={`text-product-price-${product.id}`}
                      >
                        {formatCurrency(product.price)}
                      </span>
                      {hasDiscount && (
                        <span 
                          className="text-sm text-gray-500 line-through ml-2"
                          data-testid={`text-product-original-price-${product.id}`}
                        >
                          {formatCurrency(product.originalPrice!)}
                        </span>
                      )}
                    </div>
                    <Button 
                      size="sm"
                      onClick={() => addToCartMutation.mutate(product.id)}
                      disabled={addToCartMutation.isPending || !withinBudget}
                      className="bg-primary text-white hover:bg-blue-700 disabled:opacity-50"
                      data-testid={`button-add-to-cart-${product.id}`}
                    >
                      <ShoppingCart className="h-3 w-3 mr-1" />
                      {withinBudget ? "Add to Cart" : "Over Budget"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
