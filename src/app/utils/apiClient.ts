// utils/apiClient.ts
import axios from 'axios';

// Helper function to generate or get device ID
const getDeviceId = (): string => {
  if (typeof window === 'undefined') return 'server-side';
  
  let deviceId = localStorage.getItem('deviceId');
  if (!deviceId) {
    // Generate a unique device ID
    deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('deviceId', deviceId);
  }
  return deviceId;
};

const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;

  try {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const parsed = JSON.parse(userInfo);
      // console.log("parsed--?>",parsed)
      return parsed.token || null;
    }
  } catch (error) {
    console.error('Failed to parse userInfo from localStorage', error);
  }

  return null;
};

const getPinCode = (): string | null => {
  if (typeof window === 'undefined') return null;

  try {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const parsed = JSON.parse(userInfo);
      console.log("parsed--?>",parsed)
      return parsed.pincode || null;
    }
  } catch (error) {
    console.error('Failed to parse userInfo from localStorage', error);
  }

  return null;
};


const token = getToken()
const pin = getPinCode()
// console.log("pinnnn---->",pin)

// Create axios instance
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-prod.yournotebook.in/api',
  withCredentials: true,
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config) => {
    // let token: string | null = null;

    // if (typeof window !== 'undefined') {
    //   const userInfo = localStorage.getItem('userInfo');
    //   if (userInfo) {
    //     try {
    //       const parsed = JSON.parse(userInfo);
    //       token = parsed.token;
    //     } catch (error) {
    //       console.error('Failed to parse userInfo from localStorage', error);
    //     }
    //   }
    // }
    

    // const fallbackToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1lIjoiNTE2MTQiLCJqdGkiOiJjYTJiZWQyNy0zZTQ3LTRiMDMtYjY1My00MTY1YWVkMmQ0OGQiLCJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3JvbGUiOiJVc2VyIiwiZXhwIjoxNzY3ODc1MTI0LCJpc3MiOiJodHRwOi8veW91cm5vdGVib29rLmluIiwiYXVkIjoiaHR0cDovL3lvdXJub3RlYm9vay5pbiJ9.5urWe5jpdjVmw6yR-vkcJ-XJMFepzVLk7Ms27SGmeAI';

    config.headers['Authorization'] = `Bearer ${token}`;
    config.headers['x-location'] = '201301';

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


// Response Interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Optional: redirect to login or show logout modal
      console.error('Unauthorized! Logging out...');
    }
    return Promise.reject(error);
  }
);

export default apiClient;