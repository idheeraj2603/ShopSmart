import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Bot, Home, TrendingUp, Settings, ShoppingCart, LogOut, Wallet } from "lucide-react";
import ShoppingCartComponent from "@/components/cart/shopping-cart";

export default function Header() {
  const { user } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { data: cartItems = [] } = useQuery({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const formatCurrency = (amount: number | string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const cartItemCount = Array.isArray(cartItems) ? cartItems.reduce((total: number, item: any) => total + item.quantity, 0) : 0;
  const remainingBudget = (user && typeof user === 'object' && 'budget' in user && 'spentAmount' in user) 
    ? Number(user.budget) - Number(user.spentAmount) : 0;

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Bot className="text-primary text-2xl mr-3" data-testid="icon-logo" />
              <h1 className="text-xl font-bold text-gray-900" data-testid="text-app-name">
                ShopGenius AI
              </h1>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <Button variant="ghost" className="text-gray-600 hover:text-primary" data-testid="button-nav-home">
                <Home className="mr-2 h-4 w-4" />
                Home
              </Button>
              <Button variant="ghost" className="text-gray-600 hover:text-primary" data-testid="button-nav-analytics">
                <TrendingUp className="mr-2 h-4 w-4" />
                Analytics
              </Button>
              <Button variant="ghost" className="text-gray-600 hover:text-primary" data-testid="button-nav-settings">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </nav>

            <div className="flex items-center space-x-4">
              {/* Budget Display */}
              <div className="hidden sm:flex items-center bg-secondary/10 px-3 py-2 rounded-lg">
                <Wallet className="text-secondary mr-2 h-4 w-4" />
                <span className="text-sm font-medium text-secondary" data-testid="text-budget">
                  {formatCurrency(remainingBudget)}
                </span>
              </div>
              
              {/* Cart Button */}
              <Button 
                variant="ghost" 
                className="relative p-2 text-gray-600 hover:text-primary"
                onClick={() => setIsCartOpen(true)}
                data-testid="button-cart"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
                    data-testid="text-cart-count"
                  >
                    {cartItemCount}
                  </span>
                )}
              </Button>
              
              {/* User Menu */}
              <div className="flex items-center space-x-3">
                {user && typeof user === 'object' && 'profileImageUrl' in user && user.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl as string} 
                    alt="Profile"
                    className="w-8 h-8 rounded-full object-cover"
                    data-testid="img-profile"
                  />
                ) : null}
                <Button 
                  variant="ghost" 
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-accent"
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <ShoppingCartComponent 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
      />
    </>
  );
}
