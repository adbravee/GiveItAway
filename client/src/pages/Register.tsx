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
  username: Yup.string()
    .min(3, 'Username must be at least 3 characters')
    .required('Username is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Confirm password is required'),
  phoneNumber: Yup.string()
    .matches(/^\d{10}$/, 'Phone number must be 10 digits')
    .required('Phone number is required'),
});

const Register: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { login } = useAuth();

  const formik = useFormik({
    initialValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      phoneNumber: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const response = await auth.register({
          username: values.username,
          email: values.email,
          password: values.password,
          phoneNumber: values.phoneNumber,
        });

        // Store private key securely
        if (response.data.privateKey) {
          localStorage.setItem('privateKey', response.data.privateKey);
        }

        login(response.data.token, response.data.user);
        
        toast({
          title: 'Success',
          description: 'Account created successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });

        navigate('/');
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to create account',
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
          <Heading>Create Account</Heading>
          <Text color="gray.600">
            Join our community to start sharing
          </Text>
        </Box>

        <form onSubmit={formik.handleSubmit}>
          <VStack spacing={4}>
            <FormControl
              isInvalid={!!formik.errors.username && formik.touched.username}
            >
              <FormLabel>Username</FormLabel>
              <Input
                {...formik.getFieldProps('username')}
                placeholder="Choose a username"
              />
              {formik.touched.username && formik.errors.username && (
                <Text color="red.500" fontSize="sm">
                  {formik.errors.username}
                </Text>
              )}
            </FormControl>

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
              isInvalid={!!formik.errors.phoneNumber && formik.touched.phoneNumber}
            >
              <FormLabel>Phone Number</FormLabel>
              <Input
                type="tel"
                {...formik.getFieldProps('phoneNumber')}
                placeholder="Enter your phone number"
              />
              {formik.touched.phoneNumber && formik.errors.phoneNumber && (
                <Text color="red.500" fontSize="sm">
                  {formik.errors.phoneNumber}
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
                placeholder="Create a password"
              />
              {formik.touched.password && formik.errors.password && (
                <Text color="red.500" fontSize="sm">
                  {formik.errors.password}
                </Text>
              )}
            </FormControl>

            <FormControl
              isInvalid={
                !!formik.errors.confirmPassword && formik.touched.confirmPassword
              }
            >
              <FormLabel>Confirm Password</FormLabel>
              <Input
                type="password"
                {...formik.getFieldProps('confirmPassword')}
                placeholder="Confirm your password"
              />
              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <Text color="red.500" fontSize="sm">
                  {formik.errors.confirmPassword}
                </Text>
              )}
            </FormControl>

            <Button
              type="submit"
              colorScheme="teal"
              width="100%"
              isLoading={formik.isSubmitting}
            >
              Sign Up
            </Button>
          </VStack>
        </form>

        <Text textAlign="center">
          Already have an account?{' '}
          <Link as={RouterLink} to="/login" color="teal.500">
            Log in
          </Link>
        </Text>
      </VStack>
    </Box>
  );
};

export default Register; 