import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import Badge from '../components/Badge';
import AddUserModal from '../components/AddUserModal';
import { UserPlus, Shield, User, PenTool, Pencil, Trash2 } from 'lucide-react';
import styles from './TablePages.module.css';

const UserManagementPage = () => {
  const { users, currentUser, deleteUser, language } = useAppContext();
  const [filterRole, setFilterRole] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  let filteredUsers = users;
  if (filterRole !== 'all') {
    filteredUsers = filteredUsers.filter(u => u.role === filterRole);
  }

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':  return <Shield size={14} />;
      case 'editor': return <PenTool size={14} />;
      default:       return <User size={14} />;
    }
  };

  const getRoleBadgeType = (role) => {
    switch (role) {
      case 'admin':  return 'success';
      case 'editor': return 'warning';
      case 'author': return 'info';
      default:       return 'gray';
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = (user) => {
    if (user.id === currentUser?.id) {
      alert('You cannot delete your own account.');
      return;
    }
    if (window.confirm(`Remove ${user.name} from the portal? This cannot be undone.`)) {
      deleteUser(user.id);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>User Management</h2>
        <button className={styles.addBtn} onClick={() => { setEditingUser(null); setIsModalOpen(true); }}>
          <UserPlus size={18} /> Add User
        </button>
      </div>

      <div className={styles.tabBar}>
        {['all', 'admin', 'editor', 'author'].map(role => (
          <button
            key={role}
            className={`${styles.tabBtn} ${filterRole === role ? styles.tabActive : ''}`}
            onClick={() => setFilterRole(role)}
          >
            {getRoleIcon(role)}
            <span style={{ marginLeft: 6 }}>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
          </button>
        ))}
      </div>

      <div className={styles.tableCard}>
        <table className={styles.fullTable}>
          <thead>
            <tr>
              <th>Name &amp; Designation</th>
              <th>Email</th>
              <th>Role</th>
              <th>Assigned Categories</th>
              <th>Status</th>
              <th className={styles.actionHeader}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(u => (
              <tr key={u.id}>
                <td className={styles.titleCell}>
                  <div className={styles.mainTitle}>{u.name}</div>
                  <div className={styles.subTitle}>{u.designation}</div>
                </td>
                <td data-label="Email" className={styles.dateCell}>{u.email}</td>
                <td data-label="Role">
                  <Badge
                    type={getRoleBadgeType(u.role)}
                    text={u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                  />
                </td>
                <td data-label="Categories">
                  {u.role === 'editor' && u.assignedCategories?.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {u.assignedCategories.map(catId => {
                        const c = CATEGORIES.find(c => c.id === catId);
                        return (
                          <div key={catId} style={{ fontSize: '12px', color: 'var(--color-muted-fg)' }}>
                            &bull; {language === 'en' ? c?.label : c?.labelHi}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <span className={styles.unratedDash}>—</span>
                  )}
                </td>
                <td data-label="Status">
                  <Badge type="success" text="Active" />
                </td>
                <td data-label="Actions">
                  <div className={styles.actionCell}>
                    <button
                      className={styles.iconActionBtn}
                      onClick={() => handleEdit(u)}
                      title="Edit user"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className={`${styles.iconActionBtn} ${styles.dangerBtn}`}
                      onClick={() => handleDelete(u)}
                      title="Delete user"
                      disabled={u.id === currentUser?.id}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={6} className={styles.emptyTable}>No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AddUserModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        editingUser={editingUser}
      />
    </div>
  );
};

export default UserManagementPage;
