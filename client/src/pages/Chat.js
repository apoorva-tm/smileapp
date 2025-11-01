import React, { useState, useEffect, useContext, useRef } from 'react';
import { SocketContext } from '../context/SocketContext';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const Chat = () => {
  const { socket } = useContext(SocketContext);
  const { user } = useContext(AuthContext);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.user._id || selectedConversation.user);
    }
  }, [selectedConversation]);

  useEffect(() => {
    if (socket) {
      socket.on('receive_message', handleReceiveMessage);
      socket.on('message_sent', handleMessageSent);
      socket.on('user_typing', handleUserTyping);
      socket.on('user_stop_typing', handleUserStopTyping);

      return () => {
        socket.off('receive_message');
        socket.off('message_sent');
        socket.off('user_typing');
        socket.off('user_stop_typing');
      };
    }
  }, [socket, selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/conversations');
      setConversations(res.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const res = await api.get(`/chat/messages/${userId}`);
      setMessages(res.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleReceiveMessage = (message) => {
    const senderId = typeof message.sender === 'object' 
      ? message.sender._id 
      : message.sender;
    
    const currentUserId = user?.id || user?._id;
    
    if (
      selectedConversation &&
      (senderId === selectedConversation.user._id || senderId === selectedConversation.user)
    ) {
      setMessages(prev => [...prev, message]);
    }
    
    // Update conversations list
    fetchConversations();
  };

  const handleMessageSent = (message) => {
    if (selectedConversation) {
      setMessages(prev => [...prev, message]);
    }
    fetchConversations();
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !socket || !selectedConversation) return;

    const receiverId = selectedConversation.user._id || selectedConversation.user;

    socket.emit('send_message', {
      receiverId: receiverId,
      message: messageInput
    });

    setMessageInput('');
    
    // Clear typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    socket.emit('stop_typing', { receiverId });
  };

  const handleInputChange = (e) => {
    setMessageInput(e.target.value);

    if (!selectedConversation || !socket) return;

    const receiverId = selectedConversation.user._id || selectedConversation.user;
    
    socket.emit('typing', { receiverId });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { receiverId });
    }, 1000);
  };

  const handleUserTyping = (data) => {
    if (selectedConversation) {
      setTypingUsers(prev => ({
        ...prev,
        [data.userId]: true
      }));

      setTimeout(() => {
        setTypingUsers(prev => ({
          ...prev,
          [data.userId]: false
        }));
      }, 2000);
    }
  };

  const handleUserStopTyping = (data) => {
    setTypingUsers(prev => ({
      ...prev,
      [data.userId]: false
    }));
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const res = await api.get(`/chat/search?q=${encodeURIComponent(query)}`);
        setSearchResults(res.data);
      } catch (error) {
        console.error('Error searching users:', error);
      }
    } else {
      setSearchResults([]);
    }
  };

  const selectUser = async (selectedUser) => {
    // Check if conversation already exists
    const existingConv = conversations.find(
      conv => (conv.user._id || conv.user) === (selectedUser._id || selectedUser)
    );

    if (existingConv) {
      setSelectedConversation(existingConv);
    } else {
      setSelectedConversation({
        user: selectedUser,
        lastMessage: null,
        unreadCount: 0
      });
      setMessages([]);
    }

    setSearchQuery('');
    setSearchResults([]);
  };

  const formatDate = (date) => {
    const now = new Date();
    const msgDate = new Date(date);
    const diffInSeconds = Math.floor((now - msgDate) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return msgDate.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
          <div className="flex h-full">
            {/* Conversations List */}
            <div className="w-1/3 border-r border-gray-200 flex flex-col">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-bold mb-4">Messages</h2>
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                {searchResults.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {searchResults.map(result => (
                      <div
                        key={result._id}
                        onClick={() => selectUser(result)}
                        className="flex items-center p-2 hover:bg-gray-100 cursor-pointer rounded"
                      >
                        {result.profilePicture ? (
                          <img
                            src={`http://localhost:5000${result.profilePicture}`}
                            alt={result.username}
                            className="h-10 w-10 rounded-full object-cover mr-3"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                            <span className="text-gray-600">
                              {result.username?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <span className="font-medium">{result.username}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                {conversations.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No conversations yet. Start a new chat!
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv.user._id || conv.user}
                      onClick={() => setSelectedConversation(conv)}
                      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                        selectedConversation?.user._id === (conv.user._id || conv.user) ||
                        selectedConversation?.user === (conv.user._id || conv.user)
                          ? 'bg-indigo-50'
                          : ''
                      }`}
                    >
                      <div className="flex items-center">
                        {conv.user.profilePicture ? (
                          <img
                            src={`http://localhost:5000${conv.user.profilePicture}`}
                            alt={conv.user.username}
                            className="h-12 w-12 rounded-full object-cover mr-3"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                            <span className="text-gray-600">
                              {conv.user.username?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold truncate">{conv.user.username}</span>
                            {conv.unreadCount > 0 && (
                              <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                          {conv.lastMessage && (
                            <p className="text-sm text-gray-500 truncate">
                              {conv.lastMessage.message}
                            </p>
                          )}
                          {conv.lastMessage && (
                            <p className="text-xs text-gray-400 mt-1">
                              {formatDate(conv.lastMessage.createdAt)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <>
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center">
                      {selectedConversation.user.profilePicture ? (
                        <img
                          src={`http://localhost:5000${selectedConversation.user.profilePicture}`}
                          alt={selectedConversation.user.username}
                          className="h-10 w-10 rounded-full object-cover mr-3"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                          <span className="text-gray-600">
                            {selectedConversation.user.username?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold">{selectedConversation.user.username}</h3>
                        {typingUsers[selectedConversation.user._id || selectedConversation.user] && (
                          <p className="text-sm text-gray-500">typing...</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                    {messages.map((msg, idx) => {
                      const senderId = typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
                      const currentUserId = user?.id || user?._id;
                      const isOwn = senderId?.toString() === currentUserId?.toString();

                      return (
                        <div
                          key={idx}
                          className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              isOwn
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white text-gray-800 border border-gray-200'
                            }`}
                          >
                            {!isOwn && (
                              <p className="text-xs font-semibold mb-1 opacity-75">
                                {typeof msg.sender === 'object' ? msg.sender.username : 'User'}
                              </p>
                            )}
                            <p>{msg.message}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isOwn ? 'text-indigo-100' : 'text-gray-400'
                              }`}
                            >
                              {formatDate(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                  <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex space-x-2">
                      <input
                        ref={inputRef}
                        type="text"
                        value={messageInput}
                        onChange={handleInputChange}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={!messageInput.trim()}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Send
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <p className="text-lg mb-2">Select a conversation to start chatting</p>
                    <p className="text-sm">Or search for a user to start a new conversation</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;

