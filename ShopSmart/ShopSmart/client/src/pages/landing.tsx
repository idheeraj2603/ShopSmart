import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, Bot, Wallet, Zap, Shield, Star } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Bot className="text-primary text-2xl mr-3" />
              <h1 className="text-xl font-bold text-gray-900">ShopGenius AI</h1>
            </div>
            
            <Button 
              onClick={handleLogin}
              className="bg-primary hover:bg-blue-700 text-white"
              data-testid="button-login"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl sm:text-6xl font-bold text-gray-900 mb-6">
              Your Smart Shopping
              <span className="text-primary"> AI Assistant</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Get personalized product recommendations within your budget. 
              Shop smarter with AI-powered suggestions in Indian currency.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={handleLogin}
                size="lg"
                className="bg-primary hover:bg-blue-700 text-white"
                data-testid="button-get-started"
              >
                <Bot className="mr-2 h-5 w-5" />
                Get Started Free
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-primary text-primary hover:bg-primary hover:text-white"
              >
                <ShoppingBag className="mr-2 h-5 w-5" />
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose ShopGenius AI?
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the future of online shopping with intelligent recommendations 
              and budget management in Indian Rupees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>AI-Powered Recommendations</CardTitle>
                <CardDescription>
                  Get personalized product suggestions based on your preferences, 
                  budget, and shopping history.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <Wallet className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle>Smart Budget Management</CardTitle>
                <CardDescription>
                  Set your budget in INR and track spending automatically. 
                  Never overspend with real-time budget alerts.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>Instant Chat Support</CardTitle>
                <CardDescription>
                  Chat with our AI assistant in real-time for product recommendations, 
                  comparisons, and shopping advice.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Secure & Private</CardTitle>
                <CardDescription>
                  Your data is protected with enterprise-grade security. 
                  Shop with confidence knowing your information is safe.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Star className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Best Deals</CardTitle>
                <CardDescription>
                  Find the best deals and discounts within your budget. 
                  Save money with smart price comparisons.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <ShoppingBag className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>Easy Shopping</CardTitle>
                <CardDescription>
                  Streamlined shopping experience with one-click add to cart 
                  and intelligent product filtering.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-primary text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold mb-4">
            Ready to Start Smart Shopping?
          </h3>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of happy customers who are saving money and time 
            with our AI shopping assistant.
          </p>
          <Button 
            onClick={handleLogin}
            size="lg"
            variant="secondary"
            className="bg-white text-primary hover:bg-gray-100"
            data-testid="button-join-now"
          >
            <Bot className="mr-2 h-5 w-5" />
            Join Now - It's Free!
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center mb-4">
            <Bot className="h-6 w-6 mr-2" />
            <span className="text-lg font-semibold">ShopGenius AI</span>
          </div>
          <p className="text-gray-400">
            © 2025 ShopGenius AI. All rights reserved. 
            Your intelligent shopping companion.
          </p>
        </div>
      </footer>
    </div>
  );
}
