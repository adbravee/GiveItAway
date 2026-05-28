import React from 'react';
import { Box, Container } from '@chakra-ui/react';
import Navbar from './Navbar';
import Footer from './Footer';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <Box minH="100vh" display="flex" flexDirection="column">
      <Navbar />
      <Box flex="1" display="flex" flexDirection="column" overflowY="auto" py={8}>
        <Container maxW="container.xl" p={0} flex="1">
          {children}
        </Container>
      </Box>
      <Footer />
    </Box>
  );
};

export default Layout; 