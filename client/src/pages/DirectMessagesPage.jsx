import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import PageWrapper from '../components/ui/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import { FaArrowLeft, FaPaperPlane, FaSpinner } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const DirectMessagesPage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (userId) {
      loadConversation();
      // Poll for new messages every 3 seconds
      const interval = setInterval(loadConversation, 3000);
      return () => clearInterval(interval);
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversation = async () => {
    try {
      const response = await axiosInstance.get(`/dm/conversation/${userId}`);
      const messageList = Array.isArray(response.data) ? response.data : [];
      setMessages(messageList);

      // Extract other user info from messages
      if (messageList.length > 0) {
        const firstMessage = messageList[0];
        const currentUserId = currentUser?._id || currentUser?.id;
        const other = 
          (firstMessage.from._id === userId || firstMessage.from === userId)
            ? firstMessage.from
            : firstMessage.to;
        setOtherUser(other);
      } else {
        // No messages yet, set placeholder user
        setOtherUser({ _id: userId, name: 'User', email: '' });
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const response = await axiosInstance.post('/dm/send', {
        toUserId: userId,
        message: newMessage.trim(),
      });

      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert(error.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const currentUserId = currentUser?._id || currentUser?.id;

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto">
        <Card className="p-0">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/community')}
              className="flex items-center gap-2"
            >
              <FaArrowLeft />
              Back
            </Button>
            <Avatar name={otherUser?.name} size="md" />
            <div>
              <h2 className="font-semibold text-gray-900">
                {otherUser?.name || 'User'}
              </h2>
              <p className="text-xs text-gray-500">{otherUser?.email || ''}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="h-[500px] overflow-y-auto p-4 space-y-4 bg-gray-50">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <FaSpinner className="animate-spin text-2xl text-blue-500" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg) => {
                const msgFromId = msg.from._id || msg.from;
                const isFromMe = msgFromId === currentUserId;
                return (
                  <div
                    key={msg._id}
                    className={`flex ${isFromMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg p-3 ${
                        isFromMe
                          ? 'bg-blue-500 text-white'
                          : 'bg-white text-gray-900 border border-gray-200'
                      }`}
                    >
                      {!isFromMe && (
                        <div className="text-xs font-semibold mb-1 text-gray-600">
                          {msg.from.name}
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isFromMe ? 'text-blue-100' : 'text-gray-500'
                        }`}
                      >
                        {formatDate(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={sending}
              />
              <Button
                type="submit"
                disabled={!newMessage.trim() || sending}
                className="flex items-center gap-2"
              >
                {sending ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <FaPaperPlane />
                )}
                Send
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default DirectMessagesPage;

