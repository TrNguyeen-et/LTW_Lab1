import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialPosts, blogCategories, initialUsers } from '../data/blogData';
import { postsApi, commentsApi, categoriesApi, usersApi, authApi } from '../services/api';

const toApiPost = post => ({
  ...post,
  publishedDate: new Date(post.publishedDate || Date.now()).toISOString(),
  authorName: post.author?.name || post.authorName || '',
  authorAvatar: post.author?.avatar || post.authorAvatar || '',
  authorRole: post.author?.role || post.authorRole || '',
  comments: (post.comments || []).map(c => ({ ...c, id: Number(c.id) || 0, date: c.date ? new Date(c.date).toISOString() : new Date().toISOString() }))
});
const fromApiPost = post => ({
  ...post,
  publishedDate: typeof post.publishedDate === 'string' ? post.publishedDate.slice(0, 10) : post.publishedDate,
  author: { name: post.authorName, avatar: post.authorAvatar, role: post.authorRole },
  comments: (post.comments || []).map(c => ({ ...c, userId: c.userId, date: typeof c.date === 'string' ? c.date.replace('T', ' ').slice(0, 16) : c.date }))
});

const toApiUser = (u, password = '') => ({
  username: u.username || (u.email ? u.email.split('@')[0] : 'user'),
  name: u.name || '',
  email: u.email || '',
  password: password || u.password || '',
  role: u.role || 'user',
  birthYear: Number(u.birthYear) || 2000,
  phone: u.phone || '',
  address: u.address || '',
  avatar: u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
});
const fromApiUser = u => ({
  ...u,
  birthYear: String(u.birthYear || 2000)
});

const BlogContext = createContext();
let postsBootstrapPromise;
let categoriesBootstrapPromise;
let usersBootstrapPromise;

export function BlogProvider({ children }) {
  // 1. Quản lý Posts với LocalStorage persistence
  const [posts, setPosts] = useState(() => {
    const saved = localStorage.getItem('devblog_posts');
    return saved ? JSON.parse(saved) : initialPosts;
  });

  useEffect(() => {
    let active = true;
    postsBootstrapPromise ||= postsApi.getAll().then(async rows => {
      if (rows.length) return rows;
      return Promise.all(initialPosts.map(post => postsApi.create(toApiPost(post))));
    });
    postsBootstrapPromise.then(rows => {
      if (!active) return;
      setPosts(rows.map(fromApiPost));
    }).catch(error => console.error('Không kết nối được API bài viết:', error));
    return () => { active = false; };
  }, []);

  // 2. Quản lý Categories
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('devblog_categories');
    return saved ? JSON.parse(saved) : blogCategories;
  });

  useEffect(() => {
    let active = true;
    categoriesBootstrapPromise ||= categoriesApi.getAll();
    categoriesBootstrapPromise.then(rows => {
      if (!active || !rows.length) return;
      const mapped = rows.map(c => ({ id: c.key, dbId: c.id, name: c.name, icon: c.icon }));
      setCategories([{ id: 'all', name: 'ALL STORIES', icon: '✦' }, ...mapped]);
    }).catch(error => console.error('Không kết nối được API danh mục:', error));
    return () => { active = false; };
  }, []);

  // 3. Quản lý Users (Cả User thường & Admin)
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('devblog_users');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  useEffect(() => {
    let active = true;
    usersBootstrapPromise ||= usersApi.getAll().then(async rows => {
      if (rows.length) return rows;
      return Promise.all(initialUsers.map(u => usersApi.create(toApiUser(u, '123456'))));
    });
    usersBootstrapPromise.then(rows => {
      if (!active) return;
      setUsers(rows.map(fromApiUser));
    }).catch(error => console.error('Không kết nối được API người dùng:', error));
    return () => { active = false; };
  }, []);

  // 4. Quản lý Current User (Phiên đăng nhập)
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('devblog_current_user');
    if (saved) return JSON.parse(saved);
    return initialUsers[0]; // Mặc định là Admin để dễ dàng trải nghiệm và chấm bài
  });

  // Đồng bộ LocalStorage
  useEffect(() => {
    localStorage.setItem('devblog_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('devblog_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('devblog_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('devblog_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('devblog_current_user');
    }
  }, [currentUser]);

  // ==================== LUỒNG NGHIỆP VỤ AUTH ====================
  const login = async (email, password) => {
    try {
      const res = await authApi.login({ email: email.trim(), password });
      const loggedUser = fromApiUser(res.user);
      setCurrentUser(loggedUser);
      localStorage.setItem('devblog_current_user', JSON.stringify(loggedUser));
      return { success: true, user: loggedUser };
    } catch (error) {
      const apiMsg = error.response?.data?.message
        || error.response?.data?.title
        || 'Email hoặc mật khẩu không chính xác!';
      return { success: false, message: apiMsg };
    }
  };

  const register = async (userData) => {
    try {
      const res = await authApi.register({
        email: userData.email.trim(),
        password: userData.password,
        name: userData.name?.trim() || undefined,
        birthYear: userData.birthYear ? Number(userData.birthYear) : undefined,
        phone: userData.phone?.trim() || undefined,
        address: userData.address?.trim() || undefined
      });
      const createdUser = fromApiUser(res.user);
      setUsers(prev => [...prev.filter(u => u.email !== createdUser.email), createdUser]);
      setCurrentUser(createdUser);
      localStorage.setItem('devblog_current_user', JSON.stringify(createdUser));
      return { success: true, user: createdUser };
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstValidationError = errors ? Object.values(errors).flat()[0] : null;
      const apiMsg = firstValidationError
        || error.response?.data?.message
        || 'Đăng ký thất bại, vui lòng kiểm tra lại thông tin!';
      return { success: false, message: apiMsg };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!currentUser?.id) return { success: false, message: 'Bạn chưa đăng nhập!' };
    try {
      const res = await authApi.changePassword({
        userId: currentUser.id,
        currentPassword,
        newPassword
      });
      return { success: true, message: res.message || 'Đổi mật khẩu thành công!' };
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstValidationError = errors ? Object.values(errors).flat()[0] : null;
      const apiMsg = firstValidationError
        || error.response?.data?.message
        || 'Đổi mật khẩu thất bại!';
      return { success: false, message: apiMsg };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('devblog_current_user');
  };

  // ==================== LUỒNG BÌNH LUẬN ====================
  const addComment = (postId, commentText) => {
    if (!currentUser) return { success: false, message: 'Vui lòng đăng nhập để bình luận!' };
    
    const newComment = {
      id: Date.now(),
      author: currentUser.name,
      userId: currentUser.id,
      avatar: currentUser.avatar,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      content: commentText
    };

    commentsApi.create(postId, { userId: currentUser.id, author: newComment.author, avatar: newComment.avatar, content: newComment.content })
      .then(comment => setPosts(prev => prev.map(p => p.id === postId ? {
        ...p,
        comments: (p.comments || []).map(c => c.id === newComment.id
          ? { ...comment, date: comment.date?.replace('T', ' ').slice(0, 16) }
          : c)
      } : p)))
      .catch(error => console.error('Không lưu được bình luận:', error));
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [newComment, ...(p.comments || [])]
          };
        }
        return p;
      })
    );
    return { success: true };
  };

  const deleteComment = (postId, commentId) => {
    commentsApi.remove(postId, commentId).catch(error => console.error('Không xóa được bình luận:', error));
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: p.comments.filter(c => c.id !== commentId)
          };
        }
        return p;
      })
    );
  };

  // ==================== LUỒNG QUẢN LÝ TÀI KHOẢN (USER & ADMIN) ====================
  const updateUserProfile = (updatedData) => {
    const merged = { ...currentUser, ...updatedData };
    setCurrentUser(merged);
    setUsers(prev =>
      prev.map(u => (u.id === currentUser.id ? merged : u))
    );
    if (currentUser?.id) {
      usersApi.update(currentUser.id, toApiUser(merged, updatedData.password || ''))
        .catch(error => console.error('Không cập nhật được hồ sơ người dùng:', error));
    }
  };

  const addUser = (userData) => {
    const newUser = {
      id: Date.now(),
      username: userData.email.split('@')[0],
      name: userData.name,
      email: userData.email,
      role: userData.role || 'user',
      birthYear: userData.birthYear || '2000',
      phone: userData.phone || '',
      address: userData.address || '',
      avatar: userData.role === 'admin' 
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' 
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    };
    setUsers(prev => [...prev, newUser]);
    usersApi.create(toApiUser(newUser, userData.password || '123456'))
      .then(saved => setUsers(prev => prev.map(u => (u.id === newUser.id ? fromApiUser(saved) : u))))
      .catch(error => console.error('Không tạo được người dùng:', error));
    return newUser;
  };

  const editUser = (userId, updatedData) => {
    const target = users.find(u => u.id === userId);
    if (target) {
      usersApi.update(userId, toApiUser({ ...target, ...updatedData }, updatedData.password || ''))
        .catch(error => console.error('Không cập nhật được người dùng:', error));
    }
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, ...updatedData } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser(prev => ({ ...prev, ...updatedData }));
    }
  };

  const deleteUser = (userId) => {
    if (currentUser?.id === userId) {
      alert('Không thể tự xóa tài khoản đang đăng nhập!');
      return false;
    }
    usersApi.remove(userId).catch(error => console.error('Không xóa được người dùng:', error));
    setUsers(prev => prev.filter(u => u.id !== userId));
    return true;
  };

  // ==================== LUỒNG QUẢN TRỊ BÀI VIẾT (ADMIN) ====================
  const addPost = (newPostData) => {
    const newPost = {
      id: Date.now(),
      ...newPostData,
      slug: newPostData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      author: {
        name: currentUser ? currentUser.name : 'Ban Biên Tập',
        avatar: currentUser ? currentUser.avatar : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        role: currentUser?.role === 'admin' ? 'Quản Trị Viên' : 'Tác Giả'
      },
      publishedDate: new Date().toISOString().substring(0, 10),
      views: 0,
      likes: 0,
      comments: []
    };
    postsApi.create(toApiPost(newPost)).then(saved => setPosts(prev => [fromApiPost(saved), ...prev]))
      .catch(error => console.error('Không tạo được bài viết:', error));
    return newPost;
  };

  const editPost = (postId, updatedData) => {
    const current = posts.find(p => p.id === postId);
    if (current) postsApi.update(postId, toApiPost({ ...current, ...updatedData })).catch(error => console.error('Không cập nhật được bài viết:', error));
    setPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, ...updatedData } : p))
    );
  };

  const deletePost = (postId) => {
    postsApi.remove(postId).catch(error => console.error('Không xóa được bài viết:', error));
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const togglePostVisibility = (postId) => {
    const current = posts.find(p => p.id === postId);
    if (current) postsApi.update(postId, toApiPost({ ...current, status: current.status === 'published' ? 'hidden' : 'published' }))
      .catch(error => console.error('Không cập nhật được trạng thái bài viết:', error));
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          const nextStatus = p.status === 'published' ? 'hidden' : 'published';
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };

  // ==================== LUỒNG QUẢN TRỊ DANH MỤC (ADMIN) ====================
  const addCategory = (name, icon = '📁') => {
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setCategories(prev => [...prev, { id, name, icon }]);
    categoriesApi.create({ key: id, name, icon })
      .then(saved => setCategories(prev => prev.map(c => (c.id === id ? { ...c, dbId: saved.id } : c))))
      .catch(error => console.error('Không tạo được danh mục:', error));
  };

  const editCategory = (catId, newName, newIcon) => {
    const target = categories.find(c => c.id === catId);
    const resolvedIcon = newIcon ?? target?.icon ?? '📁';
    if (target?.dbId) {
      categoriesApi.update(target.dbId, { id: target.dbId, key: catId, name: newName, icon: resolvedIcon })
        .catch(error => console.error('Không cập nhật được danh mục:', error));
    }
    setCategories(prev =>
      prev.map(c => (c.id === catId ? { ...c, name: newName, icon: resolvedIcon } : c))
    );
  };

  const deleteCategory = (catId) => {
    if (catId === 'all') {
      alert('Không thể xóa danh mục mặc định!');
      return false;
    }
    const target = categories.find(c => c.id === catId);
    if (target?.dbId) {
      categoriesApi.remove(target.dbId).catch(error => console.error('Không xóa được danh mục:', error));
    }
    setCategories(prev => prev.filter(c => c.id !== catId));
    return true;
  };

  return (
    <BlogContext.Provider
      value={{
        posts,
        categories,
        users,
        currentUser,
        setCurrentUser,
        login,
        register,
        changePassword,
        logout,
        addComment,
        deleteComment,
        updateUserProfile,
        addUser,
        editUser,
        deleteUser,
        addPost,
        editPost,
        deletePost,
        togglePostVisibility,
        addCategory,
        editCategory,
        deleteCategory
      }}
    >
      {children}
    </BlogContext.Provider>
  );
}

export function useBlog() {
  return useContext(BlogContext);
}
