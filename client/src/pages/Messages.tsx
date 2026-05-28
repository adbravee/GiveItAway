import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Grid,
  VStack,
  HStack,
  Text,
  Input,
  Button,
  Avatar,
  Divider,
  useToast,
  IconButton,
} from '@chakra-ui/react';
import { ArrowBackIcon, DeleteIcon } from '@chakra-ui/icons';
import { useAuth } from '../context/AuthContext';
import api, { messages } from '../services/api';
import { Message, User } from '../types';
import { io, Socket } from 'socket.io-client';

interface Conversation {
  user: User;
  lastMessage: Message;
  unreadCount: number;
}

const Messages: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const socketRef = useRef<Socket>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize socket connection once
  useEffect(() => {
    socketRef.current = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');
    socketRef.current.on('connect', () => console.log('Connected to Socket.IO server'));
    socketRef.current.on('new_message', (data) => {
      if (selectedUser && data.sender._id === selectedUser._id) {
        setCurrentMessages((prev) => [...prev, data]);
        scrollToBottom();
      } else {
        fetchConversations();
      }
    });
    return () => { socketRef.current?.disconnect(); };
  }, []);

  // Join room and fetch messages when a conversation is selected
  useEffect(() => {
    if (selectedUser) {
      const roomId = [user?._id, selectedUser._id].sort().join('_');
      socketRef.current?.emit('join_room', roomId);
      fetchMessages(selectedUser._id);
    }
  }, [selectedUser]);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages]);

  const fetchConversations = async () => {
    try {
      const response = await api.get('/messages/threads');
      setConversations(response.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch conversations',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const fetchMessages = async (userId: string) => {
    try {
      setLoading(true);
      const response = await messages.getConversation(userId);
      setCurrentMessages(response.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch messages',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedUser || !newMessage.trim()) return;

    try {
      const response = await messages.send({
        recipientId: selectedUser._id,
        content: newMessage,
      });

      setCurrentMessages([...currentMessages, response.data]);
      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send message',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Delete entire conversation
  const handleDeleteConversation = async (userId: string) => {
    try {
      await messages.deleteConversation(userId);
      toast({ title: 'Conversation deleted', status: 'success', duration: 3000, isClosable: true });
      fetchConversations();
      setSelectedUser(null);
    } catch (error: any) {
      toast({ title: 'Delete failed', description: error.response?.data?.message || error.message, status: 'error', duration: 3000, isClosable: true });
    }
  };

  return (
    <Grid templateColumns={{ base: '1fr', md: '300px 1fr' }} gap={6} h="calc(100vh - 100px)">
      {/* Conversations List */}
      <Box
        borderRight={{ base: 'none', md: '1px' }}
        borderRightColor="gray.200"
        overflowY="auto"
        display={{ base: selectedUser ? 'none' : 'block', md: 'block' }}
      >
        <VStack spacing={0} align="stretch">
          {conversations.map((conversation) => (
            <Box
              key={conversation.user._id}
              p={4}
              cursor="pointer"
              bg={selectedUser?._id === conversation.user._id ? 'gray.100' : 'white'}
              _hover={{ bg: 'gray.50' }}
              onClick={() => setSelectedUser(conversation.user)}
            >
              <HStack spacing={4} justify="space-between">
                <HStack>
                  <Avatar
                    size="md"
                    name={conversation.user.username}
                    src={conversation.user.profilePicture}
                  />
                </HStack>
                <Box flex="1">
                  <HStack justify="space-between">
                    <Text fontWeight="bold">{conversation.user.username}</Text>
                    {conversation.unreadCount > 0 && (
                      <Box
                        bg="red.500"
                        color="white"
                        px={2}
                        py={1}
                        borderRadius="full"
                        fontSize="xs"
                      >
                        {conversation.unreadCount}
                      </Box>
                    )}
                  </HStack>
                  <Text fontSize="sm" color="gray.500" noOfLines={1}>
                    {conversation.lastMessage.content}
                  </Text>
                </Box>
                <IconButton
                  aria-label="Delete conversation"
                  icon={<DeleteIcon />}
                  size="sm"
                  variant="ghost"
                  colorScheme="red"
                  onClick={(e) => { e.stopPropagation(); handleDeleteConversation(conversation.user._id); }}
                />
              </HStack>
            </Box>
          ))}
        </VStack>
      </Box>

      {/* Messages Area */}
      <Box
        display={{ base: selectedUser ? 'flex' : 'none', md: 'flex' }}
        flexDirection="column"
        h="100%"
      >
        {selectedUser ? (
          <>
            {/* Header */}
            <HStack p={4} borderBottom="1px" borderBottomColor="gray.200">
              <IconButton
                icon={<ArrowBackIcon />}
                aria-label="Back"
                variant="ghost"
                display={{ base: 'flex', md: 'none' }}
                onClick={() => setSelectedUser(null)}
              />
              <Avatar
                size="sm"
                name={selectedUser.username}
                src={selectedUser.profilePicture}
              />
              <Text fontWeight="bold">{selectedUser.username}</Text>
            </HStack>

            {/* Messages */}
            <Box flex="1" overflowY="auto" p={4}>
              <VStack spacing={4} align="stretch">
                {currentMessages.map((message) => (
                  <Box
                    key={message._id}
                    alignSelf={message.sender._id === user?._id ? 'flex-end' : 'flex-start'}
                    w="auto"
                    maxW={{ base: '80%', md: '70%' }}
                    wordBreak="break-word"
                  >
                    <Box
                      bg={message.sender._id === user?._id ? 'teal.500' : 'gray.100'}
                      color={message.sender._id === user?._id ? 'white' : 'black'}
                      p={{ base: 2, md: 3 }}
                      borderRadius="lg"
                    >
                      <Text whiteSpace="pre-wrap">{message.content}</Text>
                    </Box>
                    <Text fontSize="xs" color="gray.500" mt={1}
                      textAlign={message.sender._id === user?._id ? 'right' : 'left'}
                    >
                      {new Date(message.createdAt).toLocaleTimeString()}
                    </Text>
                  </Box>
                ))}
                <div ref={messagesEndRef} />
              </VStack>
            </Box>

            {/* Input Area */}
            <Box p={4} borderTop="1px" borderTopColor="gray.200">
              <HStack>
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSendMessage();
                    }
                  }}
                />
                <Button colorScheme="teal" onClick={handleSendMessage}>
                  Send
                </Button>
              </HStack>
            </Box>
          </>
        ) : (
          <Box p={8} textAlign="center" color="gray.500">
            Select a conversation to start messaging
          </Box>
        )}
      </Box>
    </Grid>
  );
};

export default Messages; 