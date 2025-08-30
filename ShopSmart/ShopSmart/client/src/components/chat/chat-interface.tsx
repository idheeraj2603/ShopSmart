import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Bot, 
  User, 
  Send, 
  Paperclip, 
  Trash2, 
  ShoppingCart,
  AlertTriangle
} from "lucide-react";

interface ChatMessage {
  id: string;
  message: string;
  isUser: boolean;
  productRecommendations?: any[];
  createdAt: string;
}

export default function ChatInterface() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentMessage, setCurrentMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["/api/chat/messages"],
    enabled: !!user,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat/message", { message });
      return response.json();
    },
    onMutate: () => {
      setIsTyping(true);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      setCurrentMessage("");
      setIsTyping(false);
    },
    onError: (error) => {
      setIsTyping(false);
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
        description: "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const clearChatMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/chat/messages");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      toast({
        title: "Success",
        description: "Chat history cleared",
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
        description: "Failed to clear chat history",
        variant: "destructive",
      });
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = () => {
    if (!currentMessage.trim()) return;
    sendMessageMutation.mutate(currentMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickAction = (action: string) => {
    const quickMessages = {
      "budget-products": "Show me products within my budget",
      "trending": "What's trending in electronics right now?",
      "deals": "Show me the best deals available today",
    };
    
    const message = quickMessages[action as keyof typeof quickMessages];
    if (message) {
      setCurrentMessage(message);
      sendMessageMutation.mutate(message);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="lg:col-span-3">
      <Card className="h-[80vh] flex flex-col" data-testid="card-chat-interface">
        {/* Chat Header */}
        <CardHeader className="border-b border-gray-200 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <Bot className="text-white h-5 w-5" />
              </div>
              <div className="ml-3">
                <h2 className="text-lg font-semibold text-gray-900" data-testid="text-chat-title">
                  AI Shopping Assistant
                </h2>
                <p className="text-sm text-gray-600">
                  Ready to help you find the best deals within your budget
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded-full">
                Online
              </span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => clearChatMutation.mutate()}
                disabled={clearChatMutation.isPending}
                data-testid="button-clear-chat"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {/* Chat Messages */}
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-4" data-testid="chat-messages">
            {/* Welcome Message */}
            {Array.isArray(messages) && messages.length === 0 && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="text-white text-sm h-4 w-4" />
                </div>
                <div className="bg-gray-50 rounded-lg p-4 max-w-md">
                  <p className="text-gray-800">
                    Hello! I'm your AI shopping assistant. I can help you find products within your{" "}
                    {user && typeof user === 'object' && 'budget' in user && 'spentAmount' in user ? formatCurrency(Number(user.budget) - Number(user.spentAmount)) : "your"} remaining budget. 
                    What are you looking for today?
                  </p>
                </div>
              </div>
            )}

            {/* Chat Messages */}
            {Array.isArray(messages) && messages.map((message: ChatMessage) => (
              <div key={message.id}>
                {message.isUser ? (
                  // User Message
                  <div className="flex items-start space-x-3 justify-end">
                    <div className="bg-primary text-white rounded-lg p-4 max-w-md">
                      <p>{message.message}</p>
                      <span className="text-xs text-blue-100 mt-1 block">
                        {formatTime(message.createdAt)}
                      </span>
                    </div>
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="text-gray-600 text-sm h-4 w-4" />
                    </div>
                  </div>
                ) : (
                  // AI Message
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="text-white text-sm h-4 w-4" />
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 max-w-2xl">
                      <p className="text-gray-800 mb-2">{message.message}</p>
                      
                      {/* Product Recommendations */}
                      {message.productRecommendations && message.productRecommendations.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          {message.productRecommendations.map((product: any, index: number) => (
                            <div 
                              key={index}
                              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                              data-testid={`product-recommendation-${index}`}
                            >
                              <h4 className="font-semibold text-gray-900 mb-1">{product.name}</h4>
                              <p className="text-sm text-gray-600 mb-2">{product.description}</p>
                              <p className="text-xs text-gray-500 mb-3">{product.reasoning}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-lg font-bold text-secondary">
                                  {formatCurrency(product.price)}
                                </span>
                                <Button 
                                  size="sm"
                                  className="bg-primary text-white hover:bg-blue-700"
                                  disabled={addToCartMutation.isPending}
                                  data-testid={`button-add-to-cart-${index}`}
                                >
                                  <ShoppingCart className="h-3 w-3 mr-1" />
                                  Add to Cart
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <span className="text-xs text-gray-500 mt-2 block">
                        {formatTime(message.createdAt)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="text-white text-sm h-4 w-4" />
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Chat Input */}
        <CardContent className="border-t border-gray-200 pt-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Input
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message here..."
                className="pr-12"
                disabled={sendMessageMutation.isPending}
                data-testid="input-chat-message"
              />
              <Button 
                variant="ghost" 
                size="sm"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary"
                data-testid="button-attach-file"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </div>
            <Button 
              onClick={handleSendMessage}
              disabled={sendMessageMutation.isPending || !currentMessage.trim()}
              className="bg-primary text-white hover:bg-blue-700"
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 mt-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleQuickAction("budget-products")}
              disabled={sendMessageMutation.isPending}
              data-testid="button-quick-budget"
            >
              Show products in my budget
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleQuickAction("trending")}
              disabled={sendMessageMutation.isPending}
              data-testid="button-quick-trending"
            >
              What's trending?
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleQuickAction("deals")}
              disabled={sendMessageMutation.isPending}
              data-testid="button-quick-deals"
            >
              Best deals today
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
