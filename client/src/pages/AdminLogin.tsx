import React, { useState } from 'react';
import { Box, Heading, Input, Button, useToast } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

const AdminLogin: React.FC = () => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogin = async () => {
    setLoading(true);
    try {
      await login(password);
      toast({ title: 'Admin logged in', status: 'success', duration: 3000, isClosable: true });
      navigate('/admin');
    } catch (error: any) {
      toast({ title: 'Login failed', description: error.response?.data?.message || error.message, status: 'error', duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxW='sm' mx='auto' mt={10} p={6} borderWidth='1px' borderRadius='md'>
      <Heading size='md' mb={4}>Admin Login</Heading>
      <Input
        type='password'
        placeholder='Enter admin password'
        mb={4}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button colorScheme='teal' onClick={handleLogin} isLoading={loading} width='full'>
        Login
      </Button>
    </Box>
  );
};

export default AdminLogin; 