// frontend/src/api/upload.js
import axios from 'axios';

// Upload 1-6 images, returns array of URLs
export const uploadImages = async (files) => {
  const formData = new FormData();
  Array.from(files).forEach(file => {
    formData.append('images', file);
  });

  const res = await axios.post('/api/upload/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return res.data.urls; // array of Cloudinary URLs
};