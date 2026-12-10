import axios from 'axios';

// A plain axios instance with no interceptors. The app's default instance
// attaches `uniqueId` to every request and strips the multipart Content-Type,
// which leaves the FormData body without a boundary — Cloudinary then cannot
// parse it. Uploads must not inherit any of that.
const cloudinaryApi = axios.create({
  withCredentials: false,
});

export default cloudinaryApi;
