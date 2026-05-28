import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Spinner,
  Center,
  Button,
  HStack,
  Input,
  FormControl,
  FormLabel,
  Switch,
  Select,
  useToast,
  Flex
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { adminApiService } from '../services/adminApi';
import { useAdminAuth } from '../context/AdminAuthContext';
import { User, Item, Message } from '../types';

const AdminDashboard: React.FC = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newIsFree, setNewIsFree] = useState(false);
  const [newPrice, setNewPrice] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newImages, setNewImages] = useState<FileList | null>(null);
  const [creating, setCreating] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const { logout } = useAdminAuth();

  const handleLogout = () => {
    logout();
    toast({ title: 'Logged out successfully', status: 'success', duration: 3000, isClosable: true });
    navigate('/admin/login');
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (tabIndex === 0) {
          const res = await adminApiService.getUsers();
          setUsers(res.data);
        } else if (tabIndex === 1) {
          const res = await adminApiService.getItems();
          setItems(res.data);
        } else if (tabIndex === 2) {
          const res = await adminApiService.getMessages();
          setMessages(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [tabIndex]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDescription || !newCategory || !newAddress) return;
    setCreating(true);
    try {
      const formData = new FormData();
      formData.append('title', newTitle);
      formData.append('description', newDescription);
      formData.append('category', newCategory);
      formData.append('isFree', String(newIsFree));
      if (!newIsFree) formData.append('price', newPrice);
      formData.append('address', newAddress);
      if (newImages) {
        Array.from(newImages).forEach(file => formData.append('images', file));
      }
      await adminApiService.createItem(formData);
      const res = await adminApiService.getItems();
      setItems(res.data);
      setNewTitle(''); setNewDescription(''); setNewCategory(''); setNewIsFree(false);
      setNewPrice(''); setNewAddress(''); setNewImages(null);
      setTabIndex(1);
    } catch (err) {
      console.error(err);
      toast({ title: 'Create failed', description: (err as any).response?.data?.message || (err as Error).message, status: 'error', duration: 3000, isClosable: true });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApiService.deleteItem(id);
      toast({ title: 'Item deleted', status: 'success', duration: 3000, isClosable: true });
      const res = await adminApiService.getItems();
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast({ title: 'Delete failed', description: (err as any).response?.data?.message || (err as Error).message, status: 'error', duration: 3000, isClosable: true });
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await adminApiService.updateItemStatus(id, status);
      toast({ title: 'Status updated', status: 'success', duration: 3000, isClosable: true });
      const res = await adminApiService.getItems();
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast({ title: 'Update failed', description: (err as any).response?.data?.message || (err as Error).message, status: 'error', duration: 3000, isClosable: true });
    }
  };

  return (
    <Box p={8}>
      <Flex justify="space-between" align="center" mb={4}>
        <Heading>Admin Dashboard</Heading>
        <Button colorScheme="red" onClick={handleLogout}>
          Logout
        </Button>
      </Flex>
      <Tabs index={tabIndex} onChange={(index) => setTabIndex(index)}>
        <TabList>
          <Tab>Users</Tab>
          <Tab>Items</Tab>
          <Tab>Messages</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>
            {loading ? (
              <Center><Spinner /></Center>
            ) : (
              <Table variant="simple">
                <Thead>
                  <Tr><Th>Username</Th><Th>Email</Th><Th>Phone</Th></Tr>
                </Thead>
                <Tbody>
                  {users.map(u => (
                    <Tr key={u._id}>
                      <Td>{u.username}</Td>
                      <Td>{u.email}</Td>
                      <Td>{u.phoneNumber || '-'}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </TabPanel>

          <TabPanel>
            <Box mb={4} as="form" onSubmit={handleCreate}>
              <Heading size="sm" mb={2}>Create New Item</Heading>
              <HStack spacing={2} wrap="wrap">
                <Input placeholder="Title" value={newTitle} onChange={e => setNewTitle(e.target.value)} size="sm"/>
                <Input placeholder="Description" value={newDescription} onChange={e => setNewDescription(e.target.value)} size="sm"/>
                <Input placeholder="Category" value={newCategory} onChange={e => setNewCategory(e.target.value)} size="sm"/>
                <FormControl display="flex" alignItems="center">
                  <FormLabel mb="0">Free</FormLabel>
                  <Switch isChecked={newIsFree} onChange={e => setNewIsFree(e.target.checked)} />
                </FormControl>
                {!newIsFree && <Input placeholder="Price" type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)} size="sm" />}
                <Input placeholder="Address" value={newAddress} onChange={e => setNewAddress(e.target.value)} size="sm"/>
                <Input type="file" multiple onChange={e => setNewImages(e.target.files)} size="sm" />
                <Button type="submit" colorScheme="teal" size="sm" isLoading={creating}>Create</Button>
              </HStack>
            </Box>
            {loading ? (
              <Center><Spinner /></Center>
            ) : (
              <Table variant="simple">
                <Thead>
                  <Tr><Th>Title</Th><Th>Category</Th><Th>Price</Th><Th>Posted By</Th><Th>Actions</Th></Tr>
                </Thead>
                <Tbody>
                  {items.map(it => (
                    <Tr key={it._id}>
                      <Td>{it.title}</Td>
                      <Td>{it.category}</Td>
                      <Td>{it.isFree ? 'Free' : `$${it.price}`}</Td>
                      <Td>{(it.postedBy as any).username}</Td>
                      <Td>
                        <Select size="sm" value={it.status} onChange={e => handleStatusChange(it._id, e.target.value)} w="auto">
                          <option value="available">Available</option>
                          <option value="pending">Pending</option>
                          <option value="claimed">Claimed</option>
                        </Select>
                        <Button size="sm" colorScheme="red" onClick={() => handleDelete(it._id)} ml={2}>Delete</Button>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </TabPanel>

          <TabPanel>
            {loading ? (
              <Center><Spinner /></Center>
            ) : (
              <Table variant="simple">
                <Thead>
                  <Tr><Th>From</Th><Th>To</Th><Th>Content</Th><Th>Date</Th></Tr>
                </Thead>
                <Tbody>
                  {messages.map(m => (
                    <Tr key={m._id}>
                      <Td>{(m.sender as any).username}</Td>
                      <Td>{(m.recipient as any).username}</Td>
                      <Td>{m.content}</Td>
                      <Td>{new Date(m.createdAt).toLocaleString()}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default AdminDashboard; 