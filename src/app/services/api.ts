// services/api.ts
import apiClient from '../utils/apiClient';

// Base API types
export interface Product {
  id: number;
  name: string;
  category: string;
  code: string;
  unitPrice: number;
  discount: string | null;
  discountedPrice: number;
  inStock: boolean;
  displayImage: string;
  avgRating: number;
  totalRating: number;
  minLimit: number;
  maxLimit: number;
  label?: string;
  image?: string;
  size?: string;
  deliveryTime?: string;
}
interface ApiOrderItem {
  productId: number;
  productName: string;
  displayUrl: string;
  shortDescription: string;
  unitPrice: number;
  discount: number;
  quantity: number;
  discountedPrice: number;
  rating: number | null;
  review: string | null;
  gst: number;
}

interface ApiPaymentDetail {
  name: string;
  info: string | null;
  value: number;
  discountedValue: string | null;
  color: string | null;
}

interface ApiOrderResponse {
  order: {
    customerName: string;
    phoneNumber: string;
    address: string;
    orderId: string;
    orderDate: string;
    quantity: number;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
    paymentMode: string;
    deliveryCharges: number;
    discount: number;
    review: boolean;
    rating: number | null;
    codCharges: number | null;
    couponDiscount: number | null;
    deliveryMode: string;
    expectedDeliveryDate: string | null;
    trackingId: string | null;
    totalMrp: number;
    actualDeliveryCharges: number;
    plateformFee: number;
    displayImages: string[] | null;
    bgColor: string;
    color: string;
    deliveryDate: string;
  };
  items: ApiOrderItem[];
  isReturnApplicable: boolean;
  isCancelApplicable: boolean;
  trackUrl: string;
  paymentDetails: ApiPaymentDetail[];
}

// Keep your existing OrderSummary interface for the component
interface OrderSummary {
  id: string;
  orderId: string;
  status: string;
  savedAmount: number;
  deliveryDate: string;
  customerName: string;
  address: string;
  phone: string;
  paymentMethod: string;
  totalItems: number;
  itemTotal: number;
  deliveryCharges: number;
  discount: number;
  amountPayable: number;
  items: OrderItem[];
  createdAt: string;
  paymentDetails: ApiPaymentDetail[]  // ✅ Correct - array of ApiPaymentDetail
  isReturnApplicable: boolean; 
  isCancelApplicable: boolean;
  trackUrl:string
}

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface Paging {
  pageNo: number;
  pageSize: number;
  pageCount: number;
  totalRecordCount: number;
}

export interface CategoryApiResponse {
  data: Product[];
  paging: Paging;
  category?: {
    id: number;
    name: string;
  };
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    phone: string;
    name?: string;
  };
  message: string;
}

export interface UserProfile {
  firstName: string;
  middleName: string | null;
  lastName: string;
  userName: string;
  email: string;
  dob: string;
  gender: string;
  userType: string;
  schoolName: string;
  countryId: number;
  stateId: number;
  cityId: number;
  pin: string;
  profilePictureUrl: string;
}

export interface Order {
  orderId: string;
  orderDate: string;
  quantity: number;
  totalAmount: number;
  orderStatus: string;
  expectedDeliveryDate: string | null;
  deliveryDate: string;
  displayImages: string[];
}

export interface UserAddress {
  id: number;
  fullName: string;
  phoneNumber: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  cityId: number;
  stateId: number;
  pin: string;
  landmark: string | null;
  addressType: string;
  isDefault: boolean;
}

export interface AddressPayload {
  fullName: string;
  phoneNumber: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  pin: string;
  stateId: number;
  cityId: number;
  landmark?: string;
  addressType: string;
  isDefault: boolean;
}
interface ApplyCouponResponse {
  success: boolean;
  message: string;
  coupon?: {
    code: string;
    title: string;
    discountAmount: number;
    discountType: 'percentage' | 'fixed';
  };
  updatedCart?: any;
}

export interface CreateOrderPayload {
  addressId: number;
  tip: number;
  paymentMode: string;
}

export interface CreateOrderResponse {
  orderId: string;
  name: string;
  description: string;
  logo: string;
  amount: number;
  customerName: string;
  phoneNumber: string;
  email: string;
  shippingAddress: string;
  paymentUri: string | null;
  redirectUri: string | null;
}

export interface LookupValue {
  id: number;
  name: string;
}

export interface LookupResponse {
  status: string;
  result: Array<{
    key: string;
    values: LookupValue[];
  }>;
}

export interface LookupData {
  states: LookupValue[];
  cities: LookupValue[];
  countries: LookupValue[];
}

// Helper function to generate or get device ID
const getDeviceId = (): string => {
  if (typeof window === 'undefined') return 'server-side';
  
  let deviceId = localStorage.getItem('deviceId');
  if (!deviceId) {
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
      console.log("parsed--?>",parsed)
      return parsed.token || null;
    }
  } catch (error) {
    console.error('Failed to parse userInfo from localStorage', error);
  }

  return null;
};

const token =getToken()

export const searchProductsAutocomplete = async (
  query: string, 
  page: number = 1,
  filters?: {
    category?: string;
    priceMin?: number;
    priceMax?: number;
    rating?: number;
    sort?: string;
    sortOrder?: 'ASC' | 'DESC';
  }
): Promise<{products: Product[], paging: any}> => {
  try {
    const params: any = {
      q: query,
      cid: 0,
      sort: filters?.sort || 'Discount',
      sort_order: filters?.sortOrder || 'ASC',
      page: page
    };

    // Add filter parameters
    if (filters?.category && filters.category !== 'all') {
      params.category = filters.category;
    }
    if (filters?.priceMin) {
      params.price_min = filters.priceMin;
    }
    if (filters?.priceMax) {
      params.price_max = filters.priceMax;
    }
    if (filters?.rating) {
      params.ratings = filters.rating;
    }

    const response = await apiClient.get('/v1/search', {
      params,
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`
      }
    });

    const responseData = response.data.data || [];
    const pagingData = response.data.paging || {
      pageNo: page,
      pageSize: 20,
      pageCount: 1,
      totalRecordCount: responseData.length
    };

    const products = responseData.map((item: any) => ({
      id: item.id,
      name: item.name,
      category: item.category || 'General',
      code: item.code || '',
      unitPrice: item.unitPrice || 0,
      discount: item.discount || null,
      discountedPrice: item.discountedPrice || item.unitPrice || 0,
      inStock: item.inStock !== false,
      displayImage: item.displayImage || item.image || '',
      avgRating: item.avgRating || 0,
      totalRating: item.totalRating || 0,
      minLimit: item.minLimit || 1,
      maxLimit: item.maxLimit || 100,
      label: item.label,
      image: item.image,
      size: item.size,
      deliveryTime: item.deliveryTime
    }));

    return {
      products: products,
      paging: pagingData
    };
  } catch (error: any) {
    console.error('Error in searchProductsAutocomplete:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to fetch search results');
  }
};


// --- ORDER MANAGEMENT ---
export const createOrder = async (payload: CreateOrderPayload): Promise<CreateOrderResponse> => {
  try {
    const response = await apiClient.post('/v1/order/CreateOrder', payload, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      }
    });
    return response.data;
  } catch (error: any) {
    console.error('Error creating order:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to create order');
  }
};


export const downloadInvoice = async (orderId: string): Promise<Blob> => {
  try {
    const response = await apiClient.get(`/v1/order/${orderId}/invoice`, {
      responseType: 'blob', // receive binary PDF
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
    });

    return response.data; // <-- PDF blob
  } catch (error: any) {
    console.error('Error downloading invoice:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to download invoice');
  }
};
export const getOrderSummary = async (orderId: string): Promise<OrderSummary> => {
  try {
    const response = await apiClient.get(`/v1/order/${orderId}/summary`, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Raw API Response:', response.data);

    // Access the data from response.data.result
    const apiData: ApiOrderResponse = response.data.result;
    const order = apiData.order;
    
    // Map API response to OrderSummary interface
    const mappedData: OrderSummary = {
      id: order.orderId,
      orderId: order.orderId,
      status: order.orderStatus,
      savedAmount: Number(order.discount) || 0,
      deliveryDate: order.deliveryDate,
      customerName: order.customerName,
      address: order.address,
      phone: order.phoneNumber,
      paymentMethod: order.paymentMode,
      totalItems: Number(order.quantity),
      itemTotal: Number(order.totalMrp) || 0,
      deliveryCharges: Number(order.deliveryCharges) || 0,
      discount: Number(order.discount) || 0,
      amountPayable: Number(order.totalAmount) || 0,
      items: apiData.items?.map((item: ApiOrderItem) => ({
        id: item.productId.toString(),
        name: item.productName,
        quantity: Number(item.quantity),
        price: Number(item.unitPrice),
        // Updated image URL construction
        image: item.displayUrl ? `https://yournotebookprod.blob.core.windows.net/${item.displayUrl}` : undefined,
      })) || [],
      createdAt: order.orderDate,
      paymentDetails: apiData.paymentDetails || [],
      isReturnApplicable: apiData.isReturnApplicable,
      isCancelApplicable: apiData.isCancelApplicable,
      trackUrl: apiData.trackUrl,
    };

    console.log('Mapped Data:', mappedData);
    return mappedData;
  } catch (error: any) {
    console.error('API Error Details:', error);
    console.error('Error Response:', error?.response?.data);
    console.error('Error Status:', error?.response?.status);
    throw new Error(error?.response?.data?.message || error.message || 'Failed to fetch order summary');
  }
};




export const applyCoupon = async (couponCode: string): Promise<ApplyCouponResponse> => {
  try {
    const response = await apiClient.patch(
      `/v1/shoppingcart/coupon/${couponCode}`,
      {}, // Empty body as coupon code is in URL
      {
        headers: {
          Accept: 'application/json',
          'x-device': getDeviceId(),
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      }
    );
    
    // Transform the response to match our expected format
    const data = response.data;
    
    return {
      success: true,
      message: data.message || 'Coupon applied successfully',
      coupon: {
        code: couponCode,
        title: data.couponTitle || data.title || 'Coupon Applied',
        discountAmount: data.discountAmount || data.discount || 0,
        discountType: data.discountType || 'fixed'
      },
      updatedCart: data
    };
  } catch (error: any) {
    console.error('Error applying c', error?.response?.data?.Message )
    // Return error response
    return {
      success: false,
      message: error?.response?.data?.Message || 
               error?.response?.data?.error || 
               'Failed to apply coupon'
    };
  }
};


// Payment verification and failure handling functions
export const confirmPayment = async (paymentData: {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  payment_mode: string;
}) => {
  try {
    const response = await apiClient.post(
      `/v1/Payment/confirmV2`,
      paymentData,  // Send the complete payment data in body
      {
        headers: {
          Accept: 'text/plain',
          'x-device': getDeviceId(),
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error confirming payment:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to confirm payment');
  }
};

// New function to handle payment failures
export const handlePaymentFailure = async (failureData: {
  code: string;
  description: string;
  source: string;
  step: string;
  reason: string;
  orderId: string;
  paymentId: string;
}) => {
  try {
    const response = await apiClient.post(
      '/v1/Payment/failV2',
      failureData,
      {
        headers: {
          Accept: 'text/plain',
          'x-device': getDeviceId(),
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error logging payment failure:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to log payment failure');
  }
};

export const createAddress = async (payload: AddressPayload) => {
  const response = await apiClient.post('/v1/user/address', payload, {
    headers: {
      'x-device': getDeviceId(),
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
    }
  });
  return response.data;
};

export const setDefaultAddress = async (addressId: number) => {
  const response = await apiClient.patch(`/v1/shoppingcart/address/${addressId}`, {}, {
    headers: {
      'x-device': getDeviceId(),
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
    }
  });
  return response.data;
};


export const deleteAddress = async (id: number) => {
  try {
    const response = await apiClient.delete(`/v1/user/address/${id}`, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting address:', error);
    throw error;
  }
};

export const updateAddress = async (id: number, payload: AddressPayload) => {
  const response = await apiClient.put(`/v1/user/address/${id}`, payload, {
    headers: {
      'x-device': getDeviceId(),
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
    }
  });
  return response.data;
};

export const getUserAddresses = async (): Promise<UserAddress[]> => {
  try {
    const response = await apiClient.get('/v1/user/address', {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      }
    });
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching user addresses:', error?.response?.data || error.message);
    return [];
  }
};

// --- AUTHENTICATION ---
export const sendOTP = async (phoneNumber: string) => {
  try {
    const response = await apiClient.get(`/v1/authenticate/otp/${phoneNumber}`, {
      headers: {
        'x-device': getDeviceId()
      }
    });
    return response.data;
  } catch (error: any) {
    console.error('Error sending OTP:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to send OTP');
  }
};

export const getOrders = async (): Promise<Order[]> => {
  try {
    const response = await apiClient.get('/v1/order', {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
    });
    return response.data.data;
  } catch (error: any) {
    console.error('Error fetching orders:', error?.response?.data || error.message);
    return [];
  }
};

export const updateUserProfile = async (profileData: UserProfile): Promise<UserProfile> => {
  try {
    const response = await apiClient.put('/v1/user', profileData, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        'Content-Type': 'application/json',
      },
    });
  

    return response.data;
  } catch (error: any) {
    console.error('Error updating user profile:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to update user profile');
  }
};

export const createUserProfile = async (profileData: UserProfile): Promise<UserProfile> => {
  try {
    const response = await apiClient.post('/v1/user', profileData, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        'Content-Type': 'application/json',
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error creating user profile:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to create user profile');
  }
};




export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const response = await apiClient.get('/v1/user',{
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${token || ''}`
      },
    });
       localStorage.setItem('userData', JSON.stringify(response.data));
    return response.data;
  } catch (error: any) {
    console.error('Error fetching user profile:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to fetch user profile');
  }
};
export const getProductsByBrand = async (
  brandName: string,
  page: string = '1',
  sort: string = 'Discount',
  sortOrder: string = 'ASC'
): Promise<CategoryApiResponse> => {
  try {
    const response = await apiClient.get('/v1/search', {
      params: {
        q: `@${brandName}`,
        cid: 0,
        product_id: 0,
        sort,
        sort_order: sortOrder,
        page
      }
    });

    // console.log("response--->",response)

    return {
      data: response.data.data || [],
      paging: response.data.paging || {
        pageNo: parseInt(page, 10),
        pageSize: 20,
        pageCount: 1,
        totalRecordCount: 0
      }
    };
  } catch (error: any) {
    console.error('Error fetching brand products:', error?.response?.data || error.message);
    return {
      data: [],
      paging: {
        pageNo: parseInt(page, 10),
        pageSize: 20,
        pageCount: 1,
        totalRecordCount: 0
      }
    };
  }
};


export const getLookupData = async (): Promise<LookupData> => {
  try {
    const response = await fetch('https://api-prod.yournotebook.in/api/v1/lookUp?fieldGroups=State&fieldGroups=city&fieldGroups=Country');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: LookupResponse = await response.json();
    
    if (data.status !== 'Success' || !data.result) {
      throw new Error('Invalid response from lookup API');
    }
    
    const states = data.result.find(item => item.key === 'State')?.values || [];
    const cities = data.result.find(item => item.key === 'City')?.values || [];
    const countries = data.result.find(item => item.key === 'Country')?.values || [];
    
    return {
      states: states.sort((a, b) => a.name.localeCompare(b.name)),
      cities: cities.sort((a, b) => a.name.localeCompare(b.name)),
      countries: countries.sort((a, b) => a.name.localeCompare(b.name))
    };
  } catch (error: any) {
    console.error('Error fetching lookup data:', error);
    throw new Error(error.message || 'Failed to fetch lookup data');
  }
};

// PATCH: Update product quantity in cart
export const updateProductInCart = async (productId: number, quantity: number) => {
  try {
    const response = await apiClient.patch('/v1/shoppingcart', {
      productId,
      quantity,
    }, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      }
    });

    return response.data;
  } catch (error: any) {
    console.error('Error updating cart:', error?.response?.data || error.message);
    throw new Error(error?.response || 'Failed to update cart');
  }
};


// --- SHOPPING CART ---
export const addProductToCart = async (productId: number, quantity: number) => {
  try {
    const response = await apiClient.post('/v1/shoppingcart', {
      productId,
      quantity,
    }, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`, // if token is required
      }
    });

    return response.data;
  } catch (error: any) {
    console.error('Error adding product to cart:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Requested quanity could not be fullfilled due to huge demand');
  }
};


// GET: Fetch cart data
export const getCart = async () => {
  try {
    const response = await apiClient.get('/v1/shoppingcart', {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error fetching cart:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to fetch cart');
  }
};


// DELETE: Remove product from cart
export const removeProductFromCart = async (productId: number) => {
  try {
    const response = await apiClient.delete(`/v1/shoppingcart/product/${productId}`, {
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Error removing product from cart:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Failed to remove product');
  }
};




export const verifyOTP = async (username: string, otp: string): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post('/v1/authenticate/otplogin', {
      username,
      otp,
      deviceId: getDeviceId()
    }, {
      headers: {
        'x-device': getDeviceId()
      }
    });
    
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    
    return response.data;
  } catch (error: any) {
    console.error('Error verifying OTP:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.message || 'Invalid OTP');
  }
};

export const logout = async () => {
  try {
    localStorage.removeItem('token');
    return { success: true };
  } catch (error: any) {
    console.error('Error during logout:', error);
    return { success: false };
  }
};

export const subscribeEmail = async (email: string): Promise<void> => {
  await apiClient.post('v1/notification/subscribe', { email });
};

// --- PRODUCTS ---
export const getHomeData = async (): Promise<Product[]> => {
  try {
    const res = await apiClient.get('/v1/home');
    return res.data;
  } catch (error) {
    console.error('Error fetching home data:', error);
    return [];
  }
};

export const getCategoryProducts = async (
  categoryId: string,
  page: string = '1',
  sort: string = 'Discount',
  sortOrder: string = 'ASC'
): Promise<CategoryApiResponse> => {
  try {
    const response = await apiClient.get('/v1/search', {
      params: {
        cid: categoryId,
        sort,
        sort_order: sortOrder,
        page
      }
    });

    return {
      data: response.data.data || [],
      paging: response.data.paging || {
        pageNo: parseInt(page, 10),
        pageSize: 21,
        pageCount: 1,
        totalRecordCount: 0
      }
    };
  } catch (error: any) {
    console.error('Error fetching category products:', error?.response?.data || error.message);
    return {
      data: [],
      paging: {
        pageNo: parseInt(page, 10),
        pageSize: 20,
        pageCount: 1,
        totalRecordCount: 0
      }
    };
  }
};

export const getFilteredProducts = async (categoryId: number, titleId: number) => {
  try {
    const response = await apiClient.get(`/v1/home/products?category=${categoryId}&title=${titleId}`);
    return response;
  } catch (error) {
    console.error('Error fetching filtered products:', error);
    throw error;
  }
};

export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const res = await apiClient.get(`/v1/product/${id}`);
    return res.data;
  } catch (error: any) {
    console.error(`Error fetching product with ID ${id}:`, error?.response?.data || error.message);
    return null;
  }
};

export const createProduct = async (product: Partial<Product>): Promise<Product> => {
  const res = await apiClient.post('/products', product);
  return res.data;
};

// --- USERS (Legacy) ---
export const loginUser = async (email: string, password: string) => {
  const res = await apiClient.post('/auth/login', { email, password });
  return res.data;
};

export const getCurrentUser = async () => {
  const res = await apiClient.get('/auth/me');
  return res.data;
};
// ✅ Use the correct response type
export const searchSuggetions = async (query: string)=> {
  try {
    const response = await apiClient.get('/v1/search/autocomplete', {
      params: {
        search: query,
        cid: 0,
      },
      headers: {
        'x-device': getDeviceId(),
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
    });

    const products = response.data?.data || [];

    // ✅ Map to array of product names
    return response.data
  } catch (error) {
    console.error('Autocomplete error:', error);
    return [];
  }
};
