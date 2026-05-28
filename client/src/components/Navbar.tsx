import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Flex,
  Text,
  Button,
  Stack,
  Link,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Avatar,
  Badge,
  useColorModeValue,
} from '@chakra-ui/react';
import { useAuth } from '../context/AuthContext';
import { messages } from '../services/api';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = React.useState(0);
  const bgColor = useColorModeValue('white', 'gray.800');

  React.useEffect(() => {
    const fetchUnreadCount = async () => {
      if (user) {
        try {
          const response = await messages.getUnreadCount();
          setUnreadCount(response.data.unreadCount);
        } catch (error) {
          console.error('Failed to fetch unread messages:', error);
        }
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  return (
    <Box bg={bgColor} px={4} shadow="sm">
      <Flex h={16} alignItems="center" justifyContent="space-between">
        <Link as={RouterLink} to="/">
          <Text fontSize="xl" fontWeight="bold" color="teal.500">
            GiveItAway
          </Text>
        </Link>

        <Flex alignItems="center">
          <Stack direction="row" spacing={4}>
            <Link as={RouterLink} to="/categories">
              Categories
            </Link>
            {user ? (
              <>
                <Link as={RouterLink} to="/post-item">
                  Post Item
                </Link>
                <Link as={RouterLink} to="/messages" position="relative">
                  Messages
                  {unreadCount > 0 && (
                    <Badge
                      colorScheme="red"
                      position="absolute"
                      top="-1"
                      right="-2"
                      borderRadius="full"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </Link>
                <Menu>
                  <MenuButton>
                    <Avatar
                      size="sm"
                      name={user.username}
                      src={user.profilePicture}
                    />
                  </MenuButton>
                  <MenuList>
                    <MenuItem as={RouterLink} to="/profile">
                      Profile
                    </MenuItem>
                    <MenuItem onClick={logout}>Logout</MenuItem>
                  </MenuList>
                </Menu>
              </>
            ) : (
              <>
                <Button
                  as={RouterLink}
                  to="/login"
                  variant="ghost"
                  colorScheme="teal"
                >
                  Login
                </Button>
                <Button as={RouterLink} to="/register" colorScheme="teal">
                  Sign Up
                </Button>
              </>
            )}
          </Stack>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Navbar; 