import React, { useState, useEffect } from 'react';
import { Modal, Input, Select, Button } from '../../design-system';
import type { SelectOption } from '../../design-system';
import { UserRecord } from '../../store/slices/usersSlice';
import { userService, ROLE_REVERSE_MAP } from '../../services/userService';
import { useAppDispatch } from '../../store';
import { addToast } from '../../store/slices/uiSlice';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<UserRecord, 'id'>) => void;
  initialData?: UserRecord | null;
  title: string;
  loading?: boolean;
}

const roleOptions: SelectOption[] = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Editor', label: 'Editor' },
  { value: 'Viewer', label: 'Viewer' },
];

const statusOptions: SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
}) => {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Viewer');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [partnerId, setPartnerId] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setSurname(initialData.surname);
      setEmail(initialData.email);
      setRole(initialData.role);
      setStatus(initialData.status);
      setPartnerId(initialData.partnerId || 0);
    } else {
      setName('');
      setSurname('');
      setEmail('');
      setRole('Viewer');
      setStatus('active');
      setPartnerId(0);
    }
    setErrors({});
  }, [initialData, isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!surname.trim()) newErrors.surname = 'Surname is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Invalid email';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (initialData) {
      // Edit mode — pass data to parent
      onSubmit({
        name,
        surname,
        email,
        role,
        status,
        image: initialData.image || '',
        partnerId: initialData.partnerId || 0,
      });
      onClose();
    } else {
      // Create mode — call API
      setCreating(true);
      try {
        await userService.create({
          name: name.trim(),
          surname: surname.trim(),
          email: email.trim(),
          partnerId,
          role: ROLE_REVERSE_MAP[role] || 3,
        });
        dispatch(addToast({ type: 'success', message: 'User created successfully' }));
        onSubmit({
          name,
          surname,
          email,
          role,
          status,
          image: '',
          partnerId,
        });
        onClose();
      } catch (err: any) {
        dispatch(addToast({ type: 'error', message: err.message || 'Failed to create user' }));
      } finally {
        setCreating(false);
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <form onSubmit={handleSubmit} className="user-form">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="First Name"
            placeholder="Enter first name"
            value={name}
            onChange={e => setName(e.target.value)}
            error={errors.name}
            fullWidth
          />
          <Input
            label="Surname"
            placeholder="Enter surname"
            value={surname}
            onChange={e => setSurname(e.target.value)}
            error={errors.surname}
            fullWidth
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="Enter email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            error={errors.email}
            fullWidth
          />
          <Input
            label="Partner ID"
            type="number"
            placeholder="Enter partner ID"
            value={partnerId || ''}
            onChange={e => setPartnerId(Number(e.target.value))}
            fullWidth
          />
          <Select
            label="Role"
            options={roleOptions}
            value={role}
            onChange={setRole}
            fullWidth
          />
          {initialData && (
            <Select
              label="Status"
              options={statusOptions}
              value={status}
              onChange={v => setStatus(v as 'active' | 'inactive')}
              fullWidth
            />
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={creating}>
            {initialData ? 'Save Changes' : 'Create User'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
