// utils/geolocation.ts
export interface LocationData {
  latitude: number;
  longitude: number;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pin: string;
  country: string;
}

const GOOGLE_MAPS_API_KEY = 'AIzaSyBbTWMfTCUxQBhDKQuIBwstszwYdtUpuG0';

export const getCurrentLocation = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    // Check if we're on a secure context (HTTPS or localhost)
    if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      reject(new Error('Geolocation requires a secure context (HTTPS)'));
      return;
    }

    console.log('Requesting geolocation...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('Location obtained successfully:', position);
        resolve(position);
      },
      (error) => {
        console.error('Geolocation error details:', {
          code: error.code,
          message: error.message,
          PERMISSION_DENIED: error.PERMISSION_DENIED,
          POSITION_UNAVAILABLE: error.POSITION_UNAVAILABLE,
          TIMEOUT: error.TIMEOUT
        });
        
        switch (error.code) {
          case 1: // PERMISSION_DENIED
            reject(new Error('Location access denied. Please enable location permissions in your browser settings.'));
            break;
          case 2: // POSITION_UNAVAILABLE
            reject(new Error('Location information is unavailable. Please check your device location settings and internet connection.'));
            break;
          case 3: // TIMEOUT
            reject(new Error('Location request timed out. Please try again.'));
            break;
          default:
            // More detailed error for unknown cases
            reject(new Error(`Geolocation failed (Error Code: ${error.code}). ${error.message || 'Please check your browser settings and try again.'}`));
            break;
        }
      },
      {
        enableHighAccuracy: false, // Changed to false for better compatibility
        timeout: 20000, // Increased timeout to 20 seconds
        maximumAge: 600000 // 10 minutes cache
      }
    );
  });
};


export const reverseGeocode = async (lat: number, lng: number): Promise<LocationData> => {
  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch location data');
    }
    
    const data = await response.json();
    
    if (data.status !== 'OK' || !data.results || data.results.length === 0) {
      throw new Error('No location data found');
    }
    
    const result = data.results[0];
    const components = result.address_components;
    
    // Extract address components
    let streetNumber = '';
    let route = '';
    let locality = '';
    let sublocality = '';
    let city = '';
    let state = '';
    let country = '';
    let postalCode = '';
    
    components.forEach((component: any) => {
      const types = component.types;
      
      if (types.includes('street_number')) {
        streetNumber = component.long_name;
      } else if (types.includes('route')) {
        route = component.long_name;
      } else if (types.includes('sublocality') || types.includes('sublocality_level_1')) {
        sublocality = component.long_name;
      } else if (types.includes('locality')) {
        locality = component.long_name;
      } else if (types.includes('administrative_area_level_2')) {
        if (!city) city = component.long_name;
      } else if (types.includes('administrative_area_level_1')) {
        state = component.long_name;
      } else if (types.includes('country')) {
        country = component.long_name;
      } else if (types.includes('postal_code')) {
        postalCode = component.long_name;
      }
    });
    
    // Construct address lines
    const addressLine1 = streetNumber && route ? `${streetNumber} ${route}` : route || '';
    const addressLine2 = sublocality || locality || '';
    const finalCity = city || locality || '';
    
    return {
      latitude: lat,
      longitude: lng,
      addressLine1: addressLine1 || 'Current Location',
      addressLine2: addressLine2 || '',
      city: finalCity,
      state: state,
      pin: postalCode,
      country: country || 'India'
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    throw new Error('Failed to get address from location');
  }
};

export const getCurrentLocationData = async (): Promise<LocationData> => {
  try {
    const position = await getCurrentLocation();
    const locationData = await reverseGeocode(
      position.coords.latitude,
      position.coords.longitude
    );
    return locationData;
  } catch (error) {
    console.error('Get current location data error:', error);
    throw error;
  }
};
