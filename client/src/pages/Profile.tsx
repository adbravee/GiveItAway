import React, { useState } from 'react';
import {
  Box,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Button,
  Avatar,
  VStack,
  useToast
} from '@chakra-ui/react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../services/api';

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('username', username);
    formData.append('phoneNumber', phoneNumber);
    if (file) formData.append('profilePicture', file);
    setLoading(true);
    try {
      const response = await auth.updateProfile(formData);
      updateUser(response.data);
      toast({ title: 'Profile updated', status: 'success', duration: 3000, isClosable: true });
    } catch (error: any) {
      toast({ title: 'Update failed', description: error.response?.data?.message || error.message, status: 'error', duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={8} maxW="md" mx="auto">
      <Heading mb={4}>Profile</Heading>
      <Box textAlign="center" mb={4}>
        <Avatar size="2xl" name={user?.username} src={user?.profilePicture} mb={2} />
      </Box>
      <Box as="form" onSubmit={handleSubmit}>
        <VStack spacing={4} align="stretch">
          <FormControl>
            <FormLabel>Username</FormLabel>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" />
          </FormControl>
          <FormControl>
            <FormLabel>Phone Number</FormLabel>
            <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Phone Number" />
          </FormControl>
          <FormControl>
            <FormLabel>Profile Picture</FormLabel>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file && (
              <Avatar
                size="xl"
                name={username}
                src={URL.createObjectURL(file)}
                mt={2}
              />
            )}
          </FormControl>
          <Button type="submit" isLoading={loading}>
            Update Profile
          </Button>
        </VStack>
      </Box>
    </Box>
  );
};

export default Profile; 