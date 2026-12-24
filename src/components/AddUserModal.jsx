import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import { X, Save, UserPlus, UserCog } from 'lucide-react';
import SelectMenu from './SelectMenu';
import styles from './AddUserModal.module.css';

const AddUserModal = ({ isOpen, onClose, editingUser = null }) => {
  const { addUser, updateUser, language } = useAppContext();
  const isEditMode = !!editingUser;

  const emptyForm = {
    name: '',
    nameHi: '',
    email: '',
    role: 'editor',
    designation: '',
    assignedCategories: [],
  };

  const [formData, setFormData] = useState(emptyForm);

  // Pre-fill form when editing
  useEffect(() => {
    if (editingUser) {
      setFormData({
        name: editingUser.name || '',
        nameHi: editingUser.nameHi || '',
        email: editingUser.email || '',
        role: editingUser.role || 'editor',
        designation: editingUser.designation || '',
        assignedCategories: editingUser.assignedCategories || [],
      });
    } else {
      setFormData(emptyForm);
    }
  }, [editingUser, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleCategory = (catId) => {
    setFormData(prev => {
      const isSelected = prev.assignedCategories.includes(catId);
      return {
        ...prev,
        assignedCategories: isSelected
          ? prev.assignedCategories.filter(id => id !== catId)
          : [...prev.assignedCategories, catId],
      };
    });
  };

  const handleSave = () => {
    if (!formData.name || !formData.email || !formData.designation) {
      alert(language === 'en' ? 'Please fill all required fields.' : 'कृपया आवश्यक फ़ील्ड भरें।');
      return;
    }
    if (formData.role === 'editor' && formData.assignedCategories.length === 0) {
      alert(language === 'en' ? 'Please assign at least one category for this editor.' : 'कृपया संपादक के लिए कम से कम एक श्रेणी असाइन करें।');
      return;
    }

    if (isEditMode) {
      updateUser(editingUser.id, formData);
    } else {
      addUser({
        ...formData,
        password: `${formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}@321`,
      });
    }

    setFormData(emptyForm);
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>

        {/* ── Header ── */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <h2 className={styles.title}>
              {isEditMode ? 'Edit User' : 'Add New User'}
            </h2>
            <span className={styles.subtitle}>
              {isEditMode
                ? `Editing profile for ${editingUser.name}`
                : 'Create a portal account for a panel member'}
            </span>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className={styles.body}>

          {/* Name row */}
          <div className={styles.row2}>
            <div className={styles.field}>
              <label>Full Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={styles.input}
                placeholder="e.g. Rajesh Kumar"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.labelHi}>पूरा नाम (Hindi)</label>
              <input
                name="nameHi"
                value={formData.nameHi}
                onChange={handleChange}
                className={`${styles.input} ${styles.inputHi}`}
                placeholder="हिंदी में नाम"
              />
            </div>
          </div>

          {/* Email + Designation row */}
          <div className={styles.row2}>
            <div className={styles.field}>
              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={styles.input}
                placeholder="user@informatics.gov.in"
              />
            </div>
            <div className={styles.field}>
              <label>Designation *</label>
              <input
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                className={styles.input}
                placeholder="e.g. Senior Technical Director"
              />
            </div>
          </div>

          {/* Role */}
          <div className={styles.field}>
            <label htmlFor="user-role">Role</label>
            <SelectMenu
              id="user-role"
              label="Role"
              value={formData.role}
              onChange={(val) => handleChange({ target: { name: 'role', value: val } })}
              options={[
                { value: 'editor', label: 'Editor (Panel Reviewer)' },
                { value: 'author', label: 'Author (NIC Officer)' },
                { value: 'admin',  label: 'Admin' },
              ]}
            />
          </div>

          {/* Category assignment (editors only) */}
          {formData.role === 'editor' && (
            <>
              <div className={styles.divider} />
              <div className={styles.field}>
                <span className={styles.sectionLabel}>Assigned Review Categories</span>
                <div className={styles.categoriesGrid}>
                  {CATEGORIES.map(c => {
                    const isActive = formData.assignedCategories.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`${styles.checkLabel} ${isActive ? styles.checkLabelActive : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={() => toggleCategory(c.id)}
                        />
                        {language === 'en' ? c.label : c.labelHi}
                      </label>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* ── Footer ── */}
        <div className={styles.footer}>
          <button className={styles.btnCancel} onClick={onClose}>Cancel</button>
          <button className={styles.btnSave} onClick={handleSave}>
            {isEditMode
              ? <><UserCog size={15} /> Update User</>
              : <><Save size={15} /> Save User</>}
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddUserModal;
