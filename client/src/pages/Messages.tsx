import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useState, useEffect, useRef } from "react";
import { Send, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import { useToast } from "@/hooks/use-toast";
import type { ThreadWithDetails, Message } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

export default function Messages() {
  const { threadId } = useParams();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [messageText, setMessageText] = useState("");
  const [isMobileThreadView, setIsMobileThreadView] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: threads } = useQuery<ThreadWithDetails[]>({
    queryKey: ["/api/threads"],
  });

  const activeThread = threads?.find((t) => t.id === threadId);

  const { data: messages } = useQuery<Message[]>({
    queryKey: ["/api/threads", threadId, "messages"],
    enabled: !!threadId,
  });

  const sendMutation = useMutation({
    mutationFn: async (body: string) => {
      if (!threadId) return;
      return apiRequest("POST", `/api/threads/${threadId}/messages`, { body });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/threads", threadId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      setMessageText("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!messageText.trim()) return;
    sendMutation.mutate(messageText);
  };

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const getOtherUser = (thread: ThreadWithDetails) => {
    return thread.buyerId === user?.id ? thread.seller : thread.buyer;
  };

  return (
    <div className="h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)] flex">
      {/* Thread List */}
      <div
        className={cn(
          "w-full md:w-80 lg:w-96 border-r flex flex-col",
          isMobileThreadView && "hidden md:flex"
        )}
      >
        <div className="p-4 border-b">
          <h2 className="text-xl font-bold">{t("messages")}</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {threads && threads.length > 0 ? (
            threads.map((thread) => {
              const otherUser = getOtherUser(thread);
              const lastMessage = thread.messages[thread.messages.length - 1];

              return (
                <div
                  key={thread.id}
                  className={cn(
                    "p-4 border-b cursor-pointer hover-elevate active-elevate-2 transition-colors",
                    threadId === thread.id && "bg-muted"
                  )}
                  onClick={() => {
                    setIsMobileThreadView(true);
                    window.location.href = `/messages/${thread.id}`;
                  }}
                  data-testid={`thread-${thread.id}`}
                >
                  <div className="flex gap-3">
                    <Avatar className="h-12 w-12 flex-shrink-0">
                      <AvatarImage src={otherUser.profileImageUrl || undefined} style={{ objectFit: "cover" }} />
                      <AvatarFallback>{getInitials(otherUser.firstName, otherUser.lastName)}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-semibold truncate">
                          {otherUser.firstName} {otherUser.lastName}
                        </p>
                        {lastMessage && (
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDistanceToNow(new Date(lastMessage.createdAt), { addSuffix: true })}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-muted-foreground truncate mb-1">
                        {thread.listing.title}
                      </p>

                      {lastMessage && (
                        <p className="text-sm line-clamp-1 text-muted-foreground">
                          {lastMessage.body}
                        </p>
                      )}

                      {thread.unreadCount && thread.unreadCount > 0 && (
                        <div className="mt-1">
                          <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-primary rounded-full">
                            {thread.unreadCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <p>No conversations yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div
        className={cn(
          "flex-1 flex flex-col",
          !isMobileThreadView && "hidden md:flex"
        )}
      >
        {activeThread ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsMobileThreadView(false)}
                data-testid="button-back-to-threads"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>

              <Avatar className="h-10 w-10">
                <AvatarImage
                  src={getOtherUser(activeThread).profileImageUrl || undefined}
                  style={{ objectFit: "cover" }}
                />
                <AvatarFallback>
                  {getInitials(
                    getOtherUser(activeThread).firstName,
                    getOtherUser(activeThread).lastName
                  )}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <p className="font-semibold" data-testid="text-chat-user-name">
                  {getOtherUser(activeThread).firstName} {getOtherUser(activeThread).lastName}
                </p>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {activeThread.listing.title}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages && messages.length > 0 ? (
                messages.map((message) => {
                  const isOwn = message.senderId === user?.id;

                  return (
                    <div
                      key={message.id}
                      className={cn("flex", isOwn ? "justify-end" : "justify-start")}
                      data-testid={`message-${message.id}`}
                    >
                      <div
                        className={cn(
                          "max-w-[75%] rounded-2xl px-4 py-2",
                          isOwn
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        )}
                      >
                        <p className="whitespace-pre-wrap break-words">{message.body}</p>
                        <p
                          className={cn(
                            "text-xs mt-1",
                            isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
                          )}
                        >
                          {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <p>Start the conversation</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  placeholder={t("typeMessage")}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  data-testid="input-message"
                  className="flex-1"
                />
                <Button
                  onClick={handleSend}
                  disabled={!messageText.trim() || sendMutation.isPending}
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}
