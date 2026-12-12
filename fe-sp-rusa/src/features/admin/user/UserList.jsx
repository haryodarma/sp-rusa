import React, { useState, useEffect } from 'react';
import { adminService } from '../../../api/adminService';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { Loader2, Plus, Edit2, Trash2, X } from 'lucide-react';
import TableToolbar from '../../../components/TableToolbar';
import Pagination from '../../../components/Pagination';
import { useClientPaging, matchesText } from '../../../hooks/useClientPaging';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', email: '', role: 'guest', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      setUsers(await adminService.getUsers());
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenForm = (user = null) => {
    if (user) {
      setFormData({ id: user.id, name: user.name, email: user.email, role: user.role, password: '' });
    } else {
      setFormData({ id: null, name: '', email: '', role: 'guest', password: '' });
    }
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
      };
      
      // Password only sent if provided (required for create, optional for update)
      if (formData.password) {
        payload.password = formData.password;
      }

      if (formData.id) {
        await adminService.updateUser(formData.id, payload);
      } else {
        if (!formData.password) {
          alert('Password wajib diisi untuk user baru');
          setIsSubmitting(false);
          return;
        }
        await adminService.createUser(payload);
      }
      setShowForm(false);
      fetchUsers();
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Gagal menyimpan data';
      alert(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Yakin ingin menghapus user ini?')) {
      try {
        await adminService.deleteUser(id);
        fetchUsers();
      } catch (error) {
        alert('Gagal menghapus data');
      }
    }
  };

  const filteredUsers = users.filter(u =>
    (!filterRole || u.role === filterRole) &&
    matchesText(search, u.name, u.email)
  );
  const { page, totalPages, pageItems, setPage } = useClientPaging(filteredUsers, `${search}|${filterRole}`);

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Kelola User</h2>
          <p className="text-sm text-slate-500">Daftar pengguna terdaftar di dalam sistem.</p>
        </div>
        <Button onClick={() => handleOpenForm()} className="gap-2">
          <Plus className="w-4 h-4" /> Tambah User
        </Button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-900">{formData.id ? 'Edit User' : 'Tambah User Baru'}</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nama Lengkap"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Contoh: Budi Santoso"
                required
              />
              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                placeholder="Contoh: budi@gmail.com"
                required
              />
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Role / Peran</label>
                <select
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value})}
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm font-medium"
                >
                  <option value="guest">Guest / Pengunjung</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <Input
                label={formData.id ? "Password Baru (Biarkan kosong jika tidak diubah)" : "Password"}
                type="password"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                placeholder="Minimal 6 karakter"
                required={!formData.id}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" isLoading={isSubmitting}>Simpan</Button>
            </div>
          </form>
        </div>
      )}

      <TableToolbar
        search={search}
        onSearch={setSearch}
        placeholder="Cari nama atau email..."
        filters={[
          {
            key: 'role',
            label: 'Role',
            value: filterRole,
            onChange: setFilterRole,
            allLabel: 'Semua Role',
            options: [
              { value: 'admin', label: 'Administrator' },
              { value: 'guest', label: 'Guest / Pengunjung' },
            ],
          },
        ]}
        shown={filteredUsers.length}
        total={users.length}
        onReset={() => { setSearch(''); setFilterRole(''); }}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600 font-semibold uppercase tracking-wider">
              <th className="p-4 pl-6 w-16">ID</th>
              <th className="p-4">Nama</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4 text-right pr-6 w-32">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-400">{users.length === 0 ? 'Tidak ada data user.' : 'Tidak ada user yang cocok dengan pencarian/filter.'}</td>
              </tr>
            ) : (
              pageItems.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="p-4 pl-6 font-medium text-slate-500">#{user.id}</td>
                  <td className="p-4 font-semibold text-slate-900">{user.name}</td>
                  <td className="p-4 text-slate-600">{user.email}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      user.role === 'admin' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-50 text-slate-700 border border-slate-100'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleOpenForm(user)} className="p-2 text-slate-400 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(user.id)} className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filteredUsers.length}
          shown={pageItems.length}
          onChange={setPage}
        />

      </div>
    </div>
  );
};

export default UserList;
