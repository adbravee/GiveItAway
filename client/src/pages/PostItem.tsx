import React, { useState, useEffect, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  Switch,
  VStack,
  useToast,
  Image,
  SimpleGrid,
  IconButton,
  Text,
} from '@chakra-ui/react';
import { CloseIcon } from '@chakra-ui/icons';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { items } from '../services/api';

interface FormValues {
  title: string;
  description: string;
  category: string;
  isFree: boolean;
  price: string;
  address: string;
}

const validationSchema = Yup.object({
  title: Yup.string().required('Title is required'),
  description: Yup.string().required('Description is required'),
  category: Yup.string().required('Category is required'),
  isFree: Yup.boolean(),
  price: Yup.number().when('isFree', (isFree, schema) =>
    isFree
      ? schema
      : schema.required('Price is required').min(0, 'Price must be greater than or equal to 0')
  ),
  address: Yup.string().required('Address is required'),
});

const PostItem: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const formik = useFormik<FormValues>({
    initialValues: {
      title: '',
      description: '',
      category: '',
      isFree: false,
      price: '',
      address: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      if (images.length === 0) {
        toast({
          title: 'Error',
          description: 'Please upload at least one image',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        return;
      }

      try {
        setLoading(true);
        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('description', values.description);
        formData.append('category', values.category);
        formData.append('isFree', String(values.isFree));
        if (!values.isFree) formData.append('price', values.price);
        formData.append('address', values.address);

        images.forEach((image) => {
          formData.append('images', image);
        });

        await items.create(formData);

        toast({
          title: 'Success',
          description: 'Item posted successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });

        navigate('/');
      } catch (error: any) {
        console.error('Error posting item:', error);
        const errorMessage = error.response?.data?.message || 'Failed to post item. Please try again.';
        toast({
          title: 'Error',
          description: errorMessage,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    },
  });

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;

    const files = Array.from(fileList).filter((file): file is File => file instanceof File);
    
    const validFiles = files.filter((file) => {
      const isValidType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      
      if (!isValidType) {
        toast({
          title: 'Error',
          description: `${file.name} is not a valid image type. Please use JPEG, PNG, or WebP.`,
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
      
      if (!isValidSize) {
        toast({
          title: 'Error',
          description: `${file.name} is too large. Maximum size is 5MB.`,
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
      
      return isValidType && isValidSize;
    });

    if (validFiles.length + images.length > 5) {
      toast({
        title: 'Error',
        description: 'Maximum 5 images allowed',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setImages(prev => [...prev, ...validFiles]);
    const urls = validFiles.map(file => URL.createObjectURL(file));
    setPreviewUrls(prev => [...prev, ...urls]);
  };

  useEffect(() => {
    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const removeImage = (index: number) => {
    const newImages = [...images];
    const newUrls = [...previewUrls];
    URL.revokeObjectURL(newUrls[index]);
    newImages.splice(index, 1);
    newUrls.splice(index, 1);
    setImages(newImages);
    setPreviewUrls(newUrls);
  };

  return (
    <Box maxW="container.md" mx="auto" py={8}>
      <form onSubmit={formik.handleSubmit}>
        <VStack spacing={6}>
          {/* Image Upload */}
          <FormControl>
            <FormLabel>Images (Max 5)</FormLabel>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              display="none"
              id="image-upload"
            />
            <Button
              as="label"
              htmlFor="image-upload"
              colorScheme="teal"
              variant="outline"
              width="100%"
            >
              Upload Images
            </Button>
            {previewUrls.length > 0 && (
              <SimpleGrid columns={3} spacing={4} mt={4}>
                {previewUrls.map((url, index) => (
                  <Box key={index} position="relative">
                    <Image
                      src={url}
                      alt={`Preview ${index + 1}`}
                      borderRadius="md"
                      objectFit="cover"
                      height="100px"
                    />
                    <IconButton
                      aria-label="Remove image"
                      icon={<CloseIcon />}
                      size="xs"
                      position="absolute"
                      top={1}
                      right={1}
                      onClick={() => removeImage(index)}
                    />
                  </Box>
                ))}
              </SimpleGrid>
            )}
          </FormControl>

          {/* Title */}
          <FormControl isInvalid={!!formik.errors.title && formik.touched.title}>
            <FormLabel>Title</FormLabel>
            <Input {...formik.getFieldProps('title')} />
            {formik.touched.title && formik.errors.title && (
              <Text color="red.500" fontSize="sm">
                {formik.errors.title}
              </Text>
            )}
          </FormControl>

          {/* Description */}
          <FormControl
            isInvalid={!!formik.errors.description && formik.touched.description}
          >
            <FormLabel>Description</FormLabel>
            <Textarea {...formik.getFieldProps('description')} />
            {formik.touched.description && formik.errors.description && (
              <Text color="red.500" fontSize="sm">
                {formik.errors.description}
              </Text>
            )}
          </FormControl>

          {/* Category */}
          <FormControl
            isInvalid={!!formik.errors.category && formik.touched.category}
          >
            <FormLabel>Category</FormLabel>
            <Select
              placeholder="Select category"
              {...formik.getFieldProps('category')}
            >
              <option value="Clothes">Clothes</option>
              <option value="Furniture">Furniture</option>
              <option value="Electronics">Electronics</option>
              <option value="Books">Books</option>
              <option value="Other">Other</option>
            </Select>
            {formik.touched.category && formik.errors.category && (
              <Text color="red.500" fontSize="sm">
                {formik.errors.category}
              </Text>
            )}
          </FormControl>

          {/* Price */}
          <FormControl>
            <FormLabel>Free Item</FormLabel>
            <Switch
              isChecked={formik.values.isFree}
              onChange={() => formik.setFieldValue('isFree', !formik.values.isFree)}
            />
          </FormControl>

          {!formik.values.isFree && (
            <FormControl
              isInvalid={!!formik.errors.price && formik.touched.price}
            >
              <FormLabel>Price ($)</FormLabel>
              <Input
                type="number"
                {...formik.getFieldProps('price')}
                min="0"
                step="0.01"
              />
              {formik.touched.price && formik.errors.price && (
                <Text color="red.500" fontSize="sm">
                  {formik.errors.price}
                </Text>
              )}
            </FormControl>
          )}

          {/* Location */}
          <FormControl
            isInvalid={!!formik.errors.address && formik.touched.address}
          >
            <FormLabel>Pickup Location</FormLabel>
            <Input {...formik.getFieldProps('address')} />
            {formik.touched.address && formik.errors.address && (
              <Text color="red.500" fontSize="sm">
                {formik.errors.address}
              </Text>
            )}
          </FormControl>

          <Button
            type="submit"
            colorScheme="teal"
            width="100%"
            isLoading={loading}
          >
            Post Item
          </Button>
        </VStack>
      </form>
    </Box>
  );
};

export default PostItem; 