
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

import Sidebar from './components/Sidebar/Sidebar';
import ChatHeader from './components/ChatHeader/ChatHeader';
import MessageList from './components/MessageList/MessageList';
import ChatInput from './components/ChatInput/ChatInput';

import './App.css';

const API_BASE_URL = 'https://chatgpt-clone-api-iu0l.onrender.com/api';

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const messagesEndRef = useRef(null);

  // Scroll to the latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  // Fetch existing conversations
  const fetchConversations = async () => {
    try {
      setIsFetching(true);

      const response = await axios.get(
        `${API_BASE_URL}/chat/conversations`
      );

      console.log('Fetched conversations:', response.data);

      if (response.data.success) {
        const fetchedConversations = response.data.data;

        setConversations(
          Array.isArray(fetchedConversations)
            ? fetchedConversations
            : fetchedConversations?.conversations || []
        );
      }
    } catch (error) {
      console.error(
        'Error fetching conversations:',
        error.response?.data || error.message
      );
    } finally {
      setIsFetching(false);
    }
  };

  // Fetch conversations when the component loads
  useEffect(() => {
    fetchConversations();
  }, []);

  // Scroll when conversations change
  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  // Send a new message
  const handleSendMessage = async (question) => {
    if (!question.trim() || isLoading) return;

    const tempUserMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: question.trim(),
    };

    // Add temporary user message
    setConversations((prev) => [
      ...prev,
      tempUserMessage,
    ]);

    setIsLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/chat/conversations`,
        {
          question: question.trim(),
        }
      );

      console.log('New conversation:', response.data);

      if (response.data.success || response.data.data) {
        const {
          userConversation,
          assistantConversation,
        } = response.data.data;

        setConversations((prev) => {
          const filtered = prev.filter(
            (msg) => msg.id !== tempUserMessage.id
          );

          return [
            ...filtered,
            userConversation,
            assistantConversation,
          ];
        });
      }
    } catch (error) {
      console.error(
        'Error posting conversation:',
        error.response?.data || error.message
      );

      const errorMessage =
        error.response?.data?.message ||
        'There was an error generating a response.';

      setConversations((prev) => [
        ...prev.filter(
          (msg) => msg.id !== tempUserMessage.id
        ),
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: errorMessage,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <Sidebar />

      <main className="chat">
        <ChatHeader />

        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          isFetching={isFetching}
          messagesEndRef={messagesEndRef}
        />

        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
