import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Grid,
  Heading,
  Text,
  Image,
  Badge,
  Link,
  Select,
  HStack,
  Input,
  Button,
  useToast,
  Spinner,
  Center,
} from '@chakra-ui/react';
import { items } from '../services/api';
import { Item } from '../types';

const Home: React.FC = () => {
  const [itemsList, setItemsList] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [sortBy, setSortBy] = useState('');
  const toast = useToast();

  useEffect(() => {
    fetchItems();
  }, [category, priceRange, sortBy]);

  const fetchItems = async () => {
    try {
      const params: any = {};
      if (category) params.category = category;
      if (priceRange) {
        const [min, max] = priceRange.split('-');
        if (min) params.minPrice = parseInt(min);
        if (max) params.maxPrice = parseInt(max);
      }
      if (sortBy) params.sort = sortBy;

      const response = await items.getAll(params);
      setItemsList(response.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch items',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Center h="50vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  return (
    <Box>
      <Heading mb={8}>Available Items</Heading>

      {/* Filters */}
      <HStack spacing={4} mb={8}>
        <Select
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Clothes">Clothes</option>
          <option value="Furniture">Furniture</option>
          <option value="Electronics">Electronics</option>
          <option value="Books">Books</option>
          <option value="Other">Other</option>
        </Select>

        <Select
          placeholder="Price Range"
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value)}
        >
          <option value="0-50">$0 - $50</option>
          <option value="51-100">$51 - $100</option>
          <option value="101-500">$101 - $500</option>
          <option value="501">$501+</option>
          <option value="free">Free Items</option>
        </Select>

        <Select
          placeholder="Sort By"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="date">Newest First</option>
          <option value="-date">Oldest First</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
        </Select>

        <Button
          colorScheme="teal"
          size="md"
          px={4}
          py={2}
          minW="auto"
          onClick={() => {
            setCategory('');
            setPriceRange('');
            setSortBy('');
          }}
        >
          Clear Filters
        </Button>
      </HStack>

      {/* Items Grid */}
      <Grid
        templateColumns={{
          base: '1fr',
          md: 'repeat(2, 1fr)',
          lg: 'repeat(3, 1fr)',
        }}
        gap={6}
      >
        {itemsList.map((item) => (
          <Link
            as={RouterLink}
            to={`/items/${item._id}`}
            key={item._id}
            _hover={{ textDecoration: 'none' }}
          >
            <Box
              borderWidth="1px"
              borderRadius="lg"
              overflow="hidden"
              transition="transform 0.2s"
              _hover={{ transform: 'scale(1.02)' }}
            >
              <Image
                src={item.images[0]}
                alt={item.title}
                h="200px"
                w="100%"
                objectFit="cover"
                fallbackSrc="https://via.placeholder.com/400"
              />

              <Box p={4}>
                <Heading size="md" mb={2}>
                  {item.title}
                </Heading>

                <HStack mb={2}>
                  <Badge colorScheme={item.isFree ? 'green' : 'blue'}>
                    {item.isFree ? 'Free' : `$${item.price ?? 0}`}
                  </Badge>
                  <Badge colorScheme="purple">{item.category}</Badge>
                  <Badge
                    colorScheme={
                      item.status === 'available'
                        ? 'green'
                        : item.status === 'pending'
                        ? 'yellow'
                        : 'red'
                    }
                  >
                    {item.status}
                  </Badge>
                </HStack>

                <Text noOfLines={2} color="gray.600">
                  {item.description}
                </Text>
              </Box>
            </Box>
          </Link>
        ))}
      </Grid>

      {itemsList.length === 0 && (
        <Center h="200px">
          <Text fontSize="lg" color="gray.500">
            No items found matching your criteria
          </Text>
        </Center>
      )}
    </Box>
  );
};

export default Home; 