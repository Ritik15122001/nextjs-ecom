//@ts-ignore
//@ts-nocheck
'use client';
import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  MapPin,
  Home,
  Building,
  Star,
  X,
} from 'lucide-react';
import {
  getUserAddresses,
  deleteAddress,
  setDefaultAddress,
} from '../services/api';
import AddressFormModal from './AddressFormModal';
import Snackbar from './Common/Snackbar';
import ProductHeader from './ProductHeader';
import Footer from './Footer';

interface Address {
  id: number;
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

interface MyAddressProps {
  onBack: () => void;
}

interface SnackbarState {
  isVisible: boolean;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

interface DeleteModalState {
  isVisible: boolean;
  address: Address | null;
}

const MyAddress: React.FC<MyAddressProps> = ({ onBack }) => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<{ [key: number]: string }>({});

  // Snackbar state
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    isVisible: false,
    message: '',
    type: 'info',
  });

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({
    isVisible: false,
    address: null,
  });

  const showSnackbar = (
    message: string,
    type: 'success' | 'error' | 'warning' | 'info'
  ) => {
    setSnackbar({
      isVisible: true,
      message,
      type,
    });
  };

  const hideSnackbar = () => {
    setSnackbar((prev) => ({
      ...prev,
      isVisible: false,
    }));
  };

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUserAddresses();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to fetch addresses:', err);
      setError('Failed to load addresses. Please try again.');
      showSnackbar('Failed to load addresses. Please try again.', 'error');
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAddAddress = () => {
    setEditingAddress(null);
    setShowForm(true);
  };

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address);
    setShowForm(true);
  };

  const handleDeleteAddress = (id: number) => {
    const addressToDelete = addresses.find((addr) => addr.id === id);
    if (addressToDelete) {
      setDeleteModal({
        isVisible: true,
        address: addressToDelete,
      });
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal.address) return;
    const id = deleteModal.address.id;

    try {
      setActionLoading((prev) => ({ ...prev, [id]: 'deleting' }));
      await deleteAddress(id);
      setAddresses(addresses.filter((addr) => addr.id !== id));
      showSnackbar('Address deleted successfully', 'success');
    } catch (err: any) {
      console.error('Failed to delete address:', err);
      showSnackbar('Failed to delete address. Please try again.', 'error');
    } finally {
      setActionLoading((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
      setDeleteModal({ isVisible: false, address: null });
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isVisible: false, address: null });
  };

  const handleSetDefault = async (id: number) => {
    try {
      setActionLoading((prev) => ({ ...prev, [id]: 'setting-default' }));
      await setDefaultAddress(id);

      setAddresses(
        addresses.map((addr) => ({
          ...addr,
          isDefault: addr.id === id,
        }))
      );

      const addressName = addresses.find((addr) => addr.id === id)?.fullName;
      showSnackbar(`Default address updated to ${addressName}'s address`, 'success');
    } catch (err: any) {
      console.error('Failed to set default address:', err);
      showSnackbar('Failed to set default address. Please try again.', 'error');
    } finally {
      setActionLoading((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingAddress(null);
  };

  const handleFormSave = (isEdit: boolean = false) => {
    setShowForm(false);
    setEditingAddress(null);
    fetchAddresses();

    if (isEdit) {
      showSnackbar('Address updated successfully', 'success');
    } else {
      showSnackbar('New address added successfully', 'success');
    }
  };

  const getAddressIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'home':
        return <Home size={20} className="shipping-home-icon-svg" />;
      case 'office':
      case 'work':
        return <Building size={20} className="shipping-home-icon-svg" />;
      default:
        return <MapPin size={20} className="shipping-home-icon-svg" />;
    }
  };

  // Full page loading to avoid UI glitches
  if (loading) {
    return (
      <>
        <ProductHeader />
        <div
          style={{
            minHeight: 'calc(100vh - 120px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Loader2 className="animate-spin" size={48} />
          <p style={{ marginTop: 10 }}>Loading your addresses...</p>
        </div>
        <Footer />
      </>
    );
  }

  // Error state with header and footer
  if (error && addresses.length === 0) {
    return (
      <>
        <ProductHeader />
        <div
          className="shipping-address-container"
          style={{ minHeight: 'calc(100vh - 120px)', textAlign: 'center', paddingTop: 40 }}
        >
          <AlertCircle size={48} />
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={fetchAddresses} className="retry-button">
            Try Again
          </button>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <ProductHeader />
      <div className="order-detail-sticky-header">
        <button className="order-detail-back-button" onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <h1 className="order-detail-header-title">Shipping Address</h1>
      </div>

      <div className="shipping-address-container">
        <main className="shipping-main-content">
          <div className="shipping-title-section">
            <div className="shipping-title-content">
              <h1 className="shipping-page-title">Shipping Address</h1>
              <p className="shipping-page-subtitle">Select a saved address or add a new one</p>
            </div>
            <button className="shipping-add-btn" onClick={handleAddAddress}>
              + ADD ADDRESS
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className="shipping-empty-state">
              <div className="empty-icon">
                <MapPin size={64} />
              </div>
              <h3 className="empty-title">No addresses found</h3>
              <p className="empty-subtitle">
                Add your first address to get started with deliveries.
              </p>
              <button onClick={handleAddAddress} className="shipping-add-btn primary">
                <Plus size={20} />
                Add Your First Address
              </button>
            </div>
          ) : (
            <div className="shipping-address-list">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className={`shipping-address-card ${address.isDefault ? 'default-address' : ''}`}
                >
                  {address.isDefault && (
                    <div className="default-indicator">
                      <Star size={16} />
                      <span>Default Address</span>
                    </div>
                  )}

                  <div className="shipping-card-content">
                    <div className="shipping-card-left">
                      <div className="shipping-home-icon">{getAddressIcon(address.addressType)}</div>
                      <div className="shipping-address-details">
                        <h3 className="shipping-address-name">
                          {address.addressType} - {address.fullName}
                        </h3>
                        <p className="shipping-address-line">
                          {address.addressLine1} {address.addressLine2}
                        </p>
                      </div>
                    </div>
                    <div className="shipping-card-actions">
                      <button
                        className="shipping-edit-btn"
                        onClick={() => handleEditAddress(address)}
                        disabled={!!actionLoading[address.id]}
                      >
                        {actionLoading[address.id] === 'editing' ? (
                          <Loader2 className="animate-spin" size={16} />
                        ) : (
                          'EDIT'
                        )}
                      </button>
                      <button
                        className="shipping-delete-btn"
                        onClick={() => handleDeleteAddress(address.id)}
                        disabled={!!actionLoading[address.id]}
                        title="Delete address"
                      >
                        {actionLoading[address.id] === 'deleting' ? (
                          <Loader2 className="animate-spin" size={16} />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  {!address.isDefault && (
                    <div className="shipping-default-section">
                      <button
                        className="shipping-set-default-btn"
                        onClick={() => handleSetDefault(address.id)}
                        disabled={!!actionLoading[address.id]}
                      >
                        {actionLoading[address.id] === 'setting-default' ? (
                          <>
                            <Loader2 className="animate-spin" size={14} />
                            Setting as Default...
                          </>
                        ) : (
                          <>
                            <Star size={14} />
                            Set as Default
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {showForm && (
        <AddressFormModal
          isOpen={showForm}
          editingAddress={editingAddress}
          onClose={handleFormClose}
          onSave={() => handleFormSave(!!editingAddress)}
        />
      )}

      {deleteModal.isVisible && (
        <div className="delete-modal-overlay" onClick={cancelDelete}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-header">
              <div className="delete-modal-icon">
                <Trash2 size={24} />
              </div>
              <button className="delete-modal-close" onClick={cancelDelete} aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            <div className="delete-modal-content">
              <h3 className="delete-modal-title">Delete Address</h3>
              <p className="delete-modal-message">
                Are you sure you want to delete the address for{' '}
                <strong>{deleteModal.address?.fullName}</strong>?
              </p>
              <div className="delete-modal-address-preview">
                <p>
                  {deleteModal.address?.addressLine1} {deleteModal.address?.addressLine2}
                </p>
                <p>{deleteModal.address?.pin}</p>
              </div>
              <p className="delete-modal-warning">This action cannot be undone.</p>
            </div>

            <div className="delete-modal-actions">
              <button
                className="delete-modal-cancel"
                onClick={cancelDelete}
                disabled={!!actionLoading[deleteModal.address?.id || 0]}
              >
                Cancel
              </button>
              <button
                className="delete-modal-confirm"
                onClick={confirmDelete}
                disabled={!!actionLoading[deleteModal.address?.id || 0]}
              >
                {actionLoading[deleteModal.address?.id || 0] === 'deleting' ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Address
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        isVisible={snackbar.isVisible}
        onClose={hideSnackbar}
        duration={4000}
        position="top-right"
      />

      <Footer />
    </>
  );
};

export default MyAddress;
