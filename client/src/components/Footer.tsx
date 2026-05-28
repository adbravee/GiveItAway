import React from 'react';
import { Box, Container, Stack, Text, Link } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <Box bg="gray.50" color="gray.700" mt="auto">
      <Container
        as={Stack}
        maxW="container.xl"
        py={4}
        direction={{ base: 'column', md: 'row' }}
        spacing={4}
        justify={{ base: 'center', md: 'space-between' }}
        align={{ base: 'center', md: 'center' }}
      >
        <Text>© 2025 GiveItAway. All rights reserved</Text>
        <Stack direction="row" spacing={6}>
          <Link as={RouterLink} to="/about">
            About
          </Link>
          <Link as={RouterLink} to="/privacy">
            Privacy
          </Link>
          <Link as={RouterLink} to="/terms">
            Terms
          </Link>
          <Link href="mailto:support@giveitaway.com" color="teal.500">
            support@giveitaway.com
          </Link>
        </Stack>
      </Container>
    </Box>
  );
};

export default Footer; 