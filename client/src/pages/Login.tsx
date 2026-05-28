import React from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  Link,
  useToast,
} from '@chakra-ui/react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { auth } from '../services/api';
import { useAuth } from '../context/AuthContext';

const validationSchema = Yup.object({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

const Login: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { login } = useAuth();

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const response = await auth.login(values);
        login(response.data.token, response.data.user);
        
        toast({
          title: 'Success',
          description: 'Logged in successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });

        navigate('/');
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Invalid email or password',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    },
  });

  return (
    <Box maxW="md" mx="auto" mt={8}>
      <VStack spacing={8} align="stretch">
        <Box textAlign="center">
          <Heading>Welcome Back</Heading>
          <Text color="gray.600">
            Log in to your account to continue
          </Text>
        </Box>

        <form onSubmit={formik.handleSubmit}>
          <VStack spacing={4}>
            <FormControl
              isInvalid={!!formik.errors.email && formik.touched.email}
            >
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                {...formik.getFieldProps('email')}
                placeholder="Enter your email"
              />
              {formik.touched.email && formik.errors.email && (
                <Text color="red.500" fontSize="sm">
                  {formik.errors.email}
                </Text>
              )}
            </FormControl>

            <FormControl
              isInvalid={!!formik.errors.password && formik.touched.password}
            >
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                {...formik.getFieldProps('password')}
                placeholder="Enter your password"
              />
              {formik.touched.password && formik.errors.password && (
                <Text color="red.500" fontSize="sm">
                  {formik.errors.password}
                </Text>
              )}
            </FormControl>

            <Button
              type="submit"
              colorScheme="teal"
              width="100%"
              isLoading={formik.isSubmitting}
            >
              Log In
            </Button>
          </VStack>
        </form>

        <Text textAlign="center">
          Don't have an account?{' '}
          <Link as={RouterLink} to="/register" color="teal.500">
            Sign up
          </Link>
        </Text>
      </VStack>
    </Box>
  );
};

export default Login; 