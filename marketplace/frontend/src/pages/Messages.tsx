import React, { useEffect, useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { io, Socket } from 'socket.io-client';

const fetchConversations = async () => {
  const { data } = await apiClient.get('/messages/conversations');
  return data;
};

const fetchMessages = async (conversationId: string) => {
  const { data } = await apiClient.get(`/messages/${conversationId}`);
  return data;
};

const Messages = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations, isLoading: loadingConvos } = useQuery({
    queryKey: ['conversations'],
    queryFn: fetchConversations,
  });

  // Fetch messages for active conversation
  useEffect(() => {
    if (activeConversationId) {
      fetchMessages(activeConversationId).then(data => {
        setMessages(data);
        scrollToBottom();
      });
    }
  }, [activeConversationId]);

  // Socket connection
  useEffect(() => {
    socketRef.current = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');

    socketRef.current.on('new_message', (message: any) => {
      // If the message belongs to the currently active conversation, append it
      if (message.conversationId === activeConversationId) {
        setMessages((prev) => [...prev, message]);
        scrollToBottom();
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [activeConversationId]);

  // Join room when active conversation changes
  useEffect(() => {
    if (activeConversationId && socketRef.current) {
      socketRef.current.emit('join_conversation', activeConversationId);
    }
  }, [activeConversationId]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversationId || !socketRef.current) return;

    // Find the receiver ID based on conversation participants
    const activeConvo = conversations?.find((c: any) => c.id === activeConversationId);
    if (!activeConvo) return;
    
    const receiverId = activeConvo.participant1Id === user?.id 
      ? activeConvo.participant2Id 
      : activeConvo.participant1Id;

    const payload = {
      conversationId: activeConversationId,
      senderId: user?.id,
      receiverId,
      content: newMessage,
    };

    socketRef.current.emit('send_message', payload);
    setNewMessage('');
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Conversations Sidebar */}
      <div className="w-1/3 border-r border-slate-200 flex flex-col bg-slate-50">
        <div className="p-4 border-b border-slate-200 bg-white">
          <h2 className="text-xl font-bold text-slate-900">Messages</h2>
        </div>
        <div className="flex-grow overflow-y-auto">
          {loadingConvos ? (
            <div className="p-4 text-center text-slate-500">Loading...</div>
          ) : conversations?.length === 0 ? (
            <div className="p-4 text-center text-slate-500">No conversations yet.</div>
          ) : (
            conversations?.map((convo: any) => {
              const otherUser = convo.participant1Id === user?.id ? convo.participant2 : convo.participant1;
              const lastMessage = convo.messages?.[0];
              const isActive = convo.id === activeConversationId;

              return (
                <button
                  key={convo.id}
                  onClick={() => setActiveConversationId(convo.id)}
                  className={`w-full text-left p-4 border-b border-slate-200 hover:bg-slate-100 transition flex items-center space-x-3 ${isActive ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''}`}
                >
                  <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shrink-0">
                    {otherUser.name.charAt(0)}
                  </div>
                  <div className="overflow-hidden">
                    <div className="font-bold text-slate-900 truncate">{otherUser.name}</div>
                    <div className="text-sm text-slate-500 truncate">{lastMessage?.content || 'No messages yet'}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="w-2/3 flex flex-col bg-white">
        {activeConversationId ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-slate-200 bg-white flex items-center space-x-3">
              {(() => {
                 const convo = conversations?.find((c: any) => c.id === activeConversationId);
                 const otherUser = convo?.participant1Id === user?.id ? convo?.participant2 : convo?.participant1;
                 return (
                   <>
                     <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                       {otherUser?.name.charAt(0)}
                     </div>
                     <div>
                       <div className="font-bold text-slate-900">{otherUser?.name}</div>
                       <div className="text-xs text-slate-500">{otherUser?.role}</div>
                     </div>
                   </>
                 )
              })()}
            </div>

            {/* Messages Area */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50">
              {messages.map((msg: any) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                      isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                    }`}>
                      <div className="text-sm">{msg.content}</div>
                      <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200">
              <form onSubmit={handleSendMessage} className="flex space-x-4">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-grow border border-slate-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-indigo-600 text-white rounded-full px-6 py-2 font-medium hover:bg-indigo-700 transition disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-grow flex items-center justify-center text-slate-500 bg-slate-50">
            Select a conversation to start chatting.
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
