import React, { useState, useEffect } from 'react';
import { Modal, Input, Textarea, Checkbox, Button } from '../../design-system';
import { useAppSelector } from '../../store';
import { Role } from '../../store/slices/rolesSlice';

interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description: string; permissions: string[] }) => void;
  initialData?: Role | null;
  title: string;
}

export const RoleFormModal: React.FC<RoleFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
}) => {
  const allPermissions = useAppSelector(s => s.roles.permissions);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description);
      setPermissions([...initialData.permissions]);
    } else {
      setName('');
      setDescription('');
      setPermissions([]);
    }
    setErrors({});
  }, [initialData, isOpen]);

  const togglePermission = (key: string) => {
    setPermissions(prev =>
      prev.includes(key) ? prev.filter(p => p !== key) : [...prev, key]
    );
  };

  const toggleAll = () => {
    if (permissions.length === allPermissions.length) {
      setPermissions([]);
    } else {
      setPermissions(allPermissions.map(p => p.key));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Role name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ name, description, permissions });
    onClose();
  };

  // Group permissions by category
  const grouped = allPermissions.reduce<Record<string, typeof allPermissions>>((acc, p) => {
    const category = p.key.split('.')[0];
    if (!acc[category]) acc[category] = [];
    acc[category].push(p);
    return acc;
  }, {});

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Role Name"
            placeholder="Enter role name"
            value={name}
            onChange={e => setName(e.target.value)}
            error={errors.name}
            fullWidth
          />
          <Textarea
            label="Description"
            placeholder="Describe this role..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            fullWidth
          />

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <label style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--color-secondary-700)' }}>Permissions</label>
              <Button variant="ghost" size="sm" type="button" onClick={toggleAll}>
                {permissions.length === allPermissions.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>
            <div className="role-form__permissions">
              {Object.entries(grouped).map(([category, perms]) => (
                <div key={category} className="role-form__perm-group">
                  <h4 className="role-form__perm-category">
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </h4>
                  {perms.map(p => (
                    <div key={p.key} className="role-form__perm-item">
                      <Checkbox
                        checked={permissions.includes(p.key)}
                        onChange={() => togglePermission(p.key)}
                        label={p.label}
                      />
                      <span className="role-form__perm-desc">{p.description}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit">
            {initialData ? 'Save Changes' : 'Create Role'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
