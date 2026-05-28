import React from 'react';
import { Box, Heading, Text } from '@chakra-ui/react';

const Categories: React.FC = () => {
  return (
    <Box p={8}>
      <Heading size="lg" mb={4}>
        Categories
      </Heading>
      <Text>Select a category to filter items.</Text>
    </Box>
  );
};

export default Categories; 