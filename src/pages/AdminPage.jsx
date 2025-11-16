import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { getAuth, updatePassword, reauthenticateWithCredential, EmailAuthProvider, signOut } from "firebase/auth";
import { ref, onValue, update, push, set, remove } from 'firebase/database';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiSettings, FiBox, FiTag, FiKey, FiPlus, FiEdit2, FiTrash2, FiLogOut } from 'react-icons/fi';

const AdminPage = () => {
    // State untuk data dari Firebase
    const [heroData, setHeroData] = useState({ title: '', subtitle: '' });
    const [settings, setSettings] = useState({ bannerUrl: '', whatsappNumber: '' });
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    // State untuk form dan UI
    const [activeTab, setActiveTab] = useState('settings');
    const [newCategory, setNewCategory] = useState('');
    const [newProduct, setNewProduct] = useState({ nama: '', deskripsi: '', kategori: '', foto: '' });
    const [productImageFile, setProductImageFile] = useState(null);
    const [bannerImageFile, setBannerImageFile] = useState(null);
    const [passwords, setPasswords] = useState({ current: '', new: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', message: '' });

    // State untuk Modal Edit
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [editingImageFile, setEditingImageFile] = useState(null);
    
    const navigate = useNavigate();
    const auth = getAuth();

    useEffect(() => {
        const refs = {
            hero: ref(db, 'hero'),
            settings: ref(db, 'settings'),
            products: ref(db, 'products'),
            categories: ref(db, 'categories'),
        };

        onValue(refs.hero, (snapshot) => snapshot.val() && setHeroData(snapshot.val()));
        onValue(refs.settings, (snapshot) => snapshot.val() && setSettings(snapshot.val()));
        onValue(refs.products, (snapshot) => {
            const data = snapshot.val();
            setProducts(data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : []);
        });
        onValue(refs.categories, (snapshot) => {
            const data = snapshot.val();
            setCategories(data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : []);
        });
    }, []);

    const showFeedback = (type, message) => {
        setFeedback({ type, message });
        setTimeout(() => setFeedback({ type: '', message: '' }), 4000);
    };

    const uploadToCloudinary = async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
        try {
            const response = await axios.post(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`, formData);
            return response.data.secure_url;
        } catch (error) {
            throw new Error("Gagal mengunggah gambar.");
        }
    };

    const handleSettingsSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            let bannerUrl = settings.bannerUrl;
            if (bannerImageFile) {
                bannerUrl = await uploadToCloudinary(bannerImageFile);
            }
            const updates = { '/hero': heroData, '/settings': { ...settings, bannerUrl } };
            await update(ref(db), updates);
            showFeedback('success', 'Pengaturan umum berhasil diperbarui!');
            setBannerImageFile(null);
        } catch (error) { showFeedback('error', error.message); }
        setIsLoading(false);
    };

    const handleAddCategory = async () => {
        if (!newCategory.trim()) return;
        setIsLoading(true);
        try {
            await set(push(ref(db, 'categories')), { name: newCategory });
            showFeedback('success', `Kategori "${newCategory}" berhasil ditambahkan.`);
            setNewCategory('');
        } catch (error) { showFeedback('error', 'Gagal menambahkan kategori.'); }
        setIsLoading(false);
    };

    const handleDeleteCategory = async (category) => {
        if (window.confirm(`Anda yakin ingin menghapus kategori "${category.name}"?`)) {
            setIsLoading(true);
            try {
                await remove(ref(db, `categories/${category.id}`));
                showFeedback('success', 'Kategori berhasil dihapus.');
            } catch (error) { showFeedback('error', 'Gagal menghapus kategori.'); }
            setIsLoading(false);
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        if (!productImageFile) return showFeedback('error', 'Silakan pilih gambar produk.');
        setIsLoading(true);
        try {
            const fotoUrl = await uploadToCloudinary(productImageFile);
            await set(push(ref(db, 'products')), { ...newProduct, foto: fotoUrl });
            showFeedback('success', `Produk "${newProduct.nama}" berhasil ditambahkan.`);
            setNewProduct({ nama: '', deskripsi: '', kategori: '', foto: '' });
            setProductImageFile(null);
            e.target.reset();
        } catch (error) { showFeedback('error', error.message); }
        setIsLoading(false);
    };
    
    const handleDeleteProduct = async (product) => {
        if (window.confirm(`Anda yakin ingin menghapus produk "${product.nama}"?`)) {
            setIsLoading(true);
            try {
                await remove(ref(db, `products/${product.id}`));
                showFeedback('success', 'Produk berhasil dihapus.');
            } catch (error) {
                showFeedback('error', 'Gagal menghapus produk.');
            }
            setIsLoading(false);
        }
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setIsEditModalOpen(true);
    };
    const closeEditModal = () => {
        setEditingProduct(null);
        setIsEditModalOpen(false);
        setEditingImageFile(null);
    };

    const handleUpdateProduct = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            let fotoUrl = editingProduct.foto;
            if (editingImageFile) {
                fotoUrl = await uploadToCloudinary(editingImageFile);
            }
            const productData = { ...editingProduct, foto: fotoUrl };
            delete productData.id;
            await update(ref(db, `products/${editingProduct.id}`), productData);
            showFeedback('success', `Produk "${editingProduct.nama}" berhasil diperbarui.`);
            closeEditModal();
        } catch (error) { showFeedback('error', error.message); }
        setIsLoading(false);
    };
    
    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passwords.new.length < 6) return showFeedback('error', 'Password baru minimal 6 karakter.');
        setIsLoading(true);
        const user = auth.currentUser;
        try {
            const credential = EmailAuthProvider.credential(user.email, passwords.current);
            await reauthenticateWithCredential(user, credential);
            await updatePassword(user, passwords.new);
            showFeedback('success', 'Password berhasil diubah.');
            setPasswords({ current: '', new: '' });
        } catch (error) { showFeedback('error', 'Gagal mengubah password. Pastikan password lama Anda benar.'); }
        setIsLoading(false);
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            showFeedback('error', 'Gagal untuk logout.');
        }
    };

    const labelStyle = "block text-sm font-medium text-gray-700 mb-1";

    const renderContent = () => {
        switch (activeTab) {
            case 'settings':
                return (
                    <form onSubmit={handleSettingsSubmit} className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-900">Pengaturan Tampilan</h3>
                        <div>
                            <label htmlFor="heroTitle" className={labelStyle}>Judul Utama</label>
                            <input type="text" id="heroTitle" value={heroData.title} onChange={(e) => setHeroData({...heroData, title: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"/>
                        </div>
                        <div>
                            <label htmlFor="heroSubtitle" className={labelStyle}>Sub-judul</label>
                            <textarea id="heroSubtitle" rows="3" value={heroData.subtitle} onChange={(e) => setHeroData({...heroData, subtitle: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"></textarea>
                        </div>
                        <div>
                            <label className={labelStyle}>Gambar Banner</label>
                            <div className="mt-1 flex items-center space-x-4">
                               {settings.bannerUrl && <img src={settings.bannerUrl} alt="Banner saat ini" className="h-16 w-auto rounded-md object-cover" />}
                                <input id="bannerFile" type="file" accept="image/*" onChange={(e) => setBannerImageFile(e.target.files[0])} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"/>
                            </div>
                        </div>
                         <div>
                            <label htmlFor="whatsapp" className={labelStyle}>Nomor WhatsApp</label>
                            <input type="text" id="whatsapp" value={settings.whatsappNumber} onChange={(e) => setSettings({...settings, whatsappNumber: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"/>
                        </div>
                        <button type="submit" disabled={isLoading} className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-gray-400">
                            {isLoading ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </button>
                    </form>
                );
            case 'products':
                return (
                    <div className="space-y-8">
                        <div className="bg-white p-6 rounded-lg shadow">
                             <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 flex items-center"><FiPlus className="mr-2"/>Tambah Produk Baru</h3>
                             <form onSubmit={handleAddProduct} className="space-y-4">
                                 <div>
                                     <label htmlFor="newProductName" className={labelStyle}>Nama Produk</label>
                                     <input type="text" id="newProductName" placeholder="Contoh: Nastar Keju" value={newProduct.nama} onChange={(e) => setNewProduct({...newProduct, nama: e.target.value})} required className="w-full rounded-md border-gray-300"/>
                                 </div>
                                 <div>
                                     <label htmlFor="newProductDesc" className={labelStyle}>Deskripsi</label>
                                     <textarea id="newProductDesc" placeholder="Deskripsi singkat produk" value={newProduct.deskripsi} onChange={(e) => setNewProduct({...newProduct, deskripsi: e.target.value})} required className="w-full rounded-md border-gray-300"></textarea>
                                 </div>
                                 <div>
                                     <label htmlFor="newProductCat" className={labelStyle}>Kategori</label>
                                     <select id="newProductCat" value={newProduct.kategori} onChange={(e) => setNewProduct({...newProduct, kategori: e.target.value})} required className="w-full rounded-md border-gray-300">
                                         <option value="">Pilih Kategori</option>
                                         {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                                     </select>
                                 </div>
                                 <div>
                                     <label htmlFor="newProductFile" className={labelStyle}>Foto Produk</label>
                                     <input id="newProductFile" type="file" accept="image/*" onChange={(e) => setProductImageFile(e.target.files[0])} required className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:font-semibold"/>
                                 </div>
                                 <button type="submit" disabled={isLoading} className="inline-flex items-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 disabled:bg-gray-400">
                                     {isLoading ? 'Menambahkan...' : 'Tambah Produk'}
                                 </button>
                             </form>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Daftar Produk</h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gambar</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {products.map(product => (
                                            <tr key={product.id}>
                                                <td className="px-6 py-4 whitespace-nowrap"><img src={product.foto} alt={product.nama} className="h-12 w-12 rounded-md object-cover"/></td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.nama}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.kategori}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end items-center space-x-4">
                                                    <button onClick={() => openEditModal(product)} className="text-indigo-600 hover:text-indigo-900"><FiEdit2 size={18}/></button>
                                                    <button onClick={() => handleDeleteProduct(product)} className="text-red-600 hover:text-red-900"><FiTrash2 size={18}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                );
            case 'categories':
                 return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center"><FiPlus className="mr-2"/>Tambah Kategori Baru</h3>
                             <div>
                                 <label htmlFor="newCategoryName" className={labelStyle}>Nama Kategori</label>
                                 <div className="flex space-x-2">
                                     <input id="newCategoryName" type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Contoh: Minuman Dingin" className="flex-grow rounded-md border-gray-300"/>
                                     <button onClick={handleAddCategory} disabled={isLoading} className="inline-flex items-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 disabled:bg-gray-400">
                                         {isLoading ? '...' : 'Tambah'}
                                     </button>
                                 </div>
                             </div>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Daftar Kategori</h3>
                            <ul className="space-y-2">
                                {categories.map(cat => (
                                    <li key={cat.id} className="flex justify-between items-center p-2 rounded-md bg-gray-50">
                                        <span className="text-sm text-gray-800">{cat.name}</span>
                                        <button onClick={() => handleDeleteCategory(cat)} className="text-red-500 hover:text-red-700"><FiTrash2/></button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                );
            case 'account':
                 return (
                    <form onSubmit={handleChangePassword} className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-900">Ubah Password</h3>
                        <div>
                            <label htmlFor="currentPass" className={labelStyle}>Password Lama</label>
                            <input id="currentPass" type="password" placeholder="Masukkan password lama Anda" value={passwords.current} onChange={(e) => setPasswords({...passwords, current: e.target.value})} required className="mt-1 w-full rounded-md border-gray-300"/>
                        </div>
                        <div>
                            <label htmlFor="newPass" className={labelStyle}>Password Baru</label>
                            <input id="newPass" type="password" placeholder="Minimal 6 karakter" value={passwords.new} onChange={(e) => setPasswords({...passwords, new: e.target.value})} required className="mt-1 w-full rounded-md border-gray-300"/>
                        </div>
                        <button type="submit" disabled={isLoading} className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:bg-gray-400">
                            {isLoading ? 'Mengubah...' : 'Ubah Password'}
                        </button>
                    </form>
                );
            default:
                return null;
        }
    };
    
    const renderEditModal = () => {
        if (!isEditModalOpen || !editingProduct) return null;
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
                <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Produk: {editingProduct.nama}</h3>
                    <form onSubmit={handleUpdateProduct} className="space-y-4">
                        <div>
                            <label htmlFor="editProductName" className={labelStyle}>Nama Produk</label>
                            <input id="editProductName" type="text" value={editingProduct.nama} onChange={(e) => setEditingProduct({...editingProduct, nama: e.target.value})} className="w-full rounded-md border-gray-300" />
                        </div>
                        <div>
                            <label htmlFor="editProductDesc" className={labelStyle}>Deskripsi</label>
                            <textarea id="editProductDesc" value={editingProduct.deskripsi} onChange={(e) => setEditingProduct({...editingProduct, deskripsi: e.target.value})} className="w-full rounded-md border-gray-300"></textarea>
                        </div>
                        <div>
                            <label htmlFor="editProductCat" className={labelStyle}>Kategori</label>
                            <select id="editProductCat" value={editingProduct.kategori} onChange={(e) => setEditingProduct({...editingProduct, kategori: e.target.value})} className="w-full rounded-md border-gray-300">
                                {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                            </select>
                        </div>
                        <div>
                           <label className={labelStyle}>Ganti Foto (Opsional)</label>
                           <div className="flex items-center space-x-4">
                               <img src={editingProduct.foto} alt="Current" className="h-16 w-16 rounded-md object-cover"/>
                               <input type="file" accept="image/*" onChange={(e) => setEditingImageFile(e.target.files[0])} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0"/>
                           </div>
                        </div>
                        <div className="flex justify-end space-x-3 pt-2">
                            <button type="button" onClick={closeEditModal} className="rounded-md bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 border border-gray-300">Batal</button>
                            <button type="submit" disabled={isLoading} className="rounded-md bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:bg-gray-400">
                                {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    const tabs = [
        { id: 'settings', name: 'Pengaturan', icon: FiSettings },
        { id: 'products', name: 'Produk', icon: FiBox },
        { id: 'categories', name: 'Kategori', icon: FiTag },
        { id: 'account', name: 'Akun', icon: FiKey },
    ];

    return (
        <div className="bg-gray-100 min-h-screen font-sans">
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                    <button onClick={handleLogout} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-600 hover:bg-gray-200">
                        <FiLogOut className="mr-2 h-5 w-5" />
                        Logout
                    </button>
                </div>
                
                {feedback.message && (
                    <div className={`p-4 mb-4 rounded-md text-sm ${feedback.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {feedback.message}
                    </div>
                )}
                
                <div className="md:flex">
                    <div className="hidden md:block w-64 mr-8">
                        <nav className="space-y-1">
                            {tabs.map(tab => (
                                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                                        activeTab === tab.id ? 'bg-indigo-500 text-white' : 'text-gray-600 hover:bg-gray-200'
                                    }`}>
                                    <tab.icon className="mr-3 h-6 w-6" />
                                    {tab.name}
                                </button>
                            ))}
                        </nav>
                    </div>

                    <div className="md:hidden mb-4">
                         <select onChange={(e) => setActiveTab(e.target.value)} value={activeTab} className="w-full rounded-md border-gray-300 shadow-sm">
                            {tabs.map(tab => <option key={tab.id} value={tab.id}>{tab.name}</option>)}
                         </select>
                    </div>

                    <main className="flex-1">
                        <div className="bg-white p-6 rounded-lg shadow-lg">
                            {renderContent()}
                        </div>
                    </main>
                </div>
                
                {renderEditModal()}
            </div>
        </div>
    );
};

export default AdminPage;