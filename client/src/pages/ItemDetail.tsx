import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Heading,
  Text,
  Image,
  Badge,
  Button,
  VStack,
  HStack,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Textarea,
  Spinner,
  Center,
} from '@chakra-ui/react';
import { items, messages } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Item } from '../types';
import Map from '../components/Map';

const ItemDetail: React.FC = () => {
  const toast = useToast();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      if (!id) return;
      const response = await items.getById(id);
      setItem(response.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch item details',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      if (!id) return;
      await items.updateStatus(id, newStatus);
      fetchItem();
      toast({
        title: 'Success',
        description: 'Item status updated successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update item status',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleSendMessage = async () => {
    if (!item || !user) return;

    try {
      setSendingMessage(true);
      await messages.send({
        recipientId: item.postedBy._id,
        content: message,
        itemId: item._id,
      });

      toast({
        title: 'Success',
        description: 'Message sent successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      onClose();
      setMessage('');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send message',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setSendingMessage(false);
    }
  };

  const handleDeleteItem = async () => {
    try {
      if (!id) return;
      await items.deleteItem(id);
      toast({ title: 'Item deleted', status: 'success', duration: 3000, isClosable: true });
      navigate('/');
    } catch (error: any) {
      toast({ title: 'Error', description: error.response?.data?.message || error.message, status: 'error', duration: 3000, isClosable: true });
    }
  };

  if (loading) {
    return (
      <Center h="50vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  if (!item) {
    return (
      <Center h="50vh">
        <Text>Item not found</Text>
      </Center>
    );
  }

  return (
    <Container maxW="container.xl">
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={8}>
        {/* Images Section */}
        <Box>
          <Image
            src={item.images[0]}
            alt={item.title}
            borderRadius="lg"
            width="100%"
            height="400px"
            objectFit="cover"
            fallbackSrc="https://via.placeholder.com/600x400"
          />
          {item.images.length > 1 && (
            <Grid templateColumns="repeat(4, 1fr)" gap={2} mt={2}>
              {item.images.slice(1).map((image, index) => (
                <Image
                  key={index}
                  src={image}
                  alt={`${item.title} ${index + 2}`}
                  borderRadius="md"
                  width="100%"
                  height="100px"
                  objectFit="cover"
                  fallbackSrc="https://via.placeholder.com/100"
                  cursor="pointer"
                  onClick={() => {
                    const temp = [...item.images];
                    [temp[0], temp[index + 1]] = [temp[index + 1], temp[0]];
                    setItem({ ...item, images: temp });
                  }}
                />
              ))}
            </Grid>
          )}
        </Box>

        {/* Details Section */}
        <VStack align="stretch" spacing={4}>
          <Heading size="lg">{item.title}</Heading>

          <HStack>
            <Badge colorScheme={item.isFree ? 'green' : 'blue'} fontSize="md">
              {item.isFree ? 'Free' : `$${item.price ?? 0}`}
            </Badge>
            <Badge colorScheme="purple" fontSize="md">
              {item.category}
            </Badge>
            <Badge
              colorScheme={
                item.status === 'available'
                  ? 'green'
                  : item.status === 'pending'
                  ? 'yellow'
                  : 'red'
              }
              fontSize="md"
            >
              {item.status}
            </Badge>
          </HStack>

          <Text>{item.description}</Text>

          <Box>
            <Text fontWeight="bold" mb={2}>
              Pickup Location
            </Text>
            <Map
              latitude={item.pickupLocation.coordinates.coordinates[1]}
              longitude={item.pickupLocation.coordinates.coordinates[0]}
              address={item.pickupLocation.address}
            />
          </Box>

          <Box>
            <Text fontWeight="bold" mb={2}>
              Posted By
            </Text>
            <HStack>
              <Image
                src={item.postedBy.profilePicture}
                alt={item.postedBy.username}
                borderRadius="full"
                boxSize="40px"
              />
              <VStack align="start" spacing={0}>
                <Text>{item.postedBy.username}</Text>
                <Text fontSize="sm" color="gray.500">
                  Rating: {item.postedBy.rating}/5
                </Text>
              </VStack>
            </HStack>
          </Box>

          {user && user._id !== item.postedBy._id && (
            <Button colorScheme="teal" onClick={onOpen}>
              Contact Seller
            </Button>
          )}

          {user && user._id === item.postedBy._id && (
            <VStack spacing={2}>
              <Button
                colorScheme="yellow"
                isDisabled={item.status !== 'available'}
                onClick={() => handleStatusUpdate('pending')}
                width="100%"
              >
                Mark as Pending
              </Button>
              <Button
                colorScheme="green"
                isDisabled={item.status === 'claimed'}
                onClick={() => handleStatusUpdate('claimed')}
                width="100%"
              >
                Mark as Claimed
              </Button>
              <Button
                colorScheme="red"
                onClick={handleDeleteItem}
                width="100%"
              >
                Delete Item
              </Button>
            </VStack>
          )}
        </VStack>
      </Grid>

      {/* Message Modal */}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Contact Seller</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              mb={4}
            />
            <Button
              colorScheme="teal"
              mr={3}
              onClick={handleSendMessage}
              isLoading={sendingMessage}
            >
              Send Message
            </Button>
            <Button onClick={onClose}>Cancel</Button>
          </ModalBody>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default ItemDetail; 