# BÁO CÁO ĐỀ TÀI: XÂY DỰNG WEBSITE DẠNG BLOG (DEVBLOG)
> **Môn học:** Lập trình Web (LTW - 2026)  
> **Quy mô nhóm:** 2 - 3 sinh viên  
> **Kiến trúc:** ReactJS 18 + Vite 6 + React Router v6 (Frontend), ASP.NET Core Web API + EF Core 10 (Backend)

---

## BTH1 — GIAI ĐOẠN FRONTEND

Phần này là sản phẩm BTH1: xây dựng giao diện blog bằng React, định tuyến phía client, dữ liệu mẫu và các luồng nghiệp vụ ban đầu.

### 🧭 Các luồng nghiệp vụ cốt lõi

Dự án được xây dựng và kết nối chuẩn hóa theo đúng các luồng nghiệp vụ thực tế của một nền tảng Blog:

```
[Khách truy cập] ───────────────► Đọc bài viết ───────────────► Đăng ký/Đăng nhập
       │                                                               │
       ▼                                                               ▼
[Tìm kiếm & Lọc] ◄────────────── Phân trang & Sắp xếp          Bình luận & Cập nhật Profile
       │                                                               │
       ▼                                                               ▼
[Quản trị viên]  ───────────────► Bảng Quản trị (Admin) ───────► Quản lý Bài viết / Danh mục / Tài khoản
```

---

### 1. Luồng Người Dùng Đăng Ký, Đăng Nhập & Quản Lý Phiên (Auth Flow)
- **Đăng ký tài khoản (`/register`):**
  - Người dùng nhập Họ tên, Email, Năm sinh, Số điện thoại, Địa chỉ và Mật khẩu.
  - Hệ thống kiểm tra trùng email, xác nhận mật khẩu khớp $\rightarrow$ Tự động lưu vào hệ thống (`localStorage`) và đăng nhập.
- **Đăng nhập (`/login`):**
  - Nhập Email & Mật khẩu.
  - **Phân luồng quyền hạn:**
    - Nếu là **Admin** (`role: 'admin'`) $\rightarrow$ Tự động chuyển hướng vào **Bảng Quản trị (`/admin`)**.
    - Nếu là **User thường** $\rightarrow$ Chuyển hướng vào trang **Quản lý tài khoản (`/profile`)** hoặc danh sách bài viết.
  - Thanh Header tự động cập nhật Avatar, Tên người dùng và nút Đăng xuất.

---

### 2. Luồng Khám Phá, Tìm Kiếm, Lọc & Phân Trang Bài Viết (Browsing Flow)
- **Truy cập Trang chủ (`/`) hoặc Tất cả bài viết (`/blogs`):**
  - **Lọc theo danh mục (Filter):** Nhấp chọn *Frontend, Backend, AI & Data, DevOps, Career* $\rightarrow$ Danh sách lập tức lọc theo chuyên đề và URL cập nhật query `?category=...`.
  - **Tìm kiếm đa năng (Search):** Thanh tìm kiếm tra cứu đồng thời cả **Tiêu đề** và **Nội dung/Tóm tắt** bài viết.
  - **Sắp xếp linh hoạt (Sorting):** Cho phép sắp xếp theo *Mới nhất, Cũ nhất, Lượt xem nhiều nhất, Yêu thích nhất*.
  - **Phân trang chuẩn mực (Pagination):** Giới hạn số bài hiển thị trên mỗi trang, hỗ trợ nút *Trang trước*, các số trang *1, 2, ...* và *Trang sau*.

---

### 3. Luồng Đọc Bài Viết & Bình Luận Tương Tác (Reading & Comment Flow)
- **Truy cập chi tiết bài viết (`/blog/:id`):**
  - Hiển thị bài viết, ảnh bìa, tác giả, ngày xuất bản và lượt xem.
  - **Kiểm tra quyền bình luận:**
    - Nếu **chưa đăng nhập**: Hiển thị thông báo yêu cầu đăng nhập kèm nút dẫn đến `/login`.
    - Nếu **đã đăng nhập**: Hiển thị form bình luận với tên và avatar của người dùng hiện tại.
  - Sau khi nhấn **"Gửi bình luận"**, bình luận mới xuất hiện ngay lập tức trong danh sách bình luận phía dưới.
  - Người dùng có thể xóa bình luận của chính mình, và Admin có quyền kiểm duyệt/xóa bất kỳ bình luận nào.

---

### 4. Luồng Quản Lý Thông Tin Cá Nhân & Đổi Mật Khẩu (Profile Flow)
- **Truy cập trang cá nhân (`/profile`):**
  - **Xem và cập nhật thông tin liên hệ:** Chỉnh sửa Họ tên, Năm sinh, Số điện thoại, Địa chỉ liên hệ $\rightarrow$ Nhấn **"Lưu thay đổi thông tin"** để đồng bộ.
  - **Đổi mật khẩu tài khoản:** Nhập mật khẩu hiện tại, mật khẩu mới và xác nhận mật khẩu mới $\rightarrow$ Hệ thống kiểm tra tính hợp lệ và cập nhật bảo mật.

---

### 5. Luồng Dành Cho Quản Trị Viên (Admin Management Flow)
Truy cập tại **`/admin`** (yêu cầu tài khoản có quyền `role: 'admin'`). Hệ thống cung cấp đầy đủ 3 phân hệ quản trị CRUD:

#### a. Quản lý danh sách bài viết:
- Hiển thị danh sách bài viết dạng bảng có **tìm kiếm, lọc danh mục, sắp xếp và phân trang**.
- **Thêm bài viết mới:** Mở Modal Form nhập Tiêu đề, Danh mục, Tóm tắt, Nội dung, Ảnh bìa $\rightarrow$ Lưu và bài viết xuất hiện ngay trên trang người dùng.
- **Chỉnh sửa bài viết:** Mở Modal sửa toàn bộ nội dung của bài viết đã có.
- **Ẩn / Hiện bài viết:** Chuyển đổi trạng thái giữa `published` (Đang hiển thị) và `hidden` (Đang ẩn). Khi ẩn, người dùng thường sẽ không thấy bài viết trên trang chủ hay trang `/blogs`.
- **Xóa bài viết:** Xóa vĩnh viễn bài viết khỏi hệ thống kèm hộp thoại xác nhận.

#### b. Quản lý danh mục bài viết:
- Thêm mới danh mục (nhập Tên danh mục và Biểu tượng icon).
- Chỉnh sửa tên danh mục trực tiếp.
- Xóa danh mục không còn sử dụng.

#### c. Quản lý tài khoản (Người dùng & Quản trị viên):
- Hiển thị danh sách toàn bộ tài khoản với tìm kiếm và lọc theo vai trò (Admin / User).
- **Thêm mới tài khoản:** Tạo tài khoản Quản trị viên mới hoặc Người dùng mới.
- **Sửa thông tin tài khoản:** Cập nhật họ tên, vai trò (phân quyền Admin/User), số điện thoại, địa chỉ và mật khẩu.
- **Xóa tài khoản:** Xóa tài khoản vi phạm (hệ thống có cơ chế bảo vệ ngăn Admin tự xóa chính mình).

---

## 🛠️ HƯỚNG DẪN KIỂM THỬ TRỰC TIẾP

1. **Chạy server máy cục bộ:**
   ```bash
   npm run dev
   ```
2. **Truy cập web:** [http://localhost:3000](http://localhost:3000)
3. **Đổi tài khoản nhanh:** Nhấp vào Avatar góc trên cùng bên phải thanh Header để chuyển đổi tức thì giữa:
   - `🛡️ Admin` (`admin@devblog.com`)
   - `👤 User` (`hoang.dev@example.com`)
4. **Chuyển đổi ngôn ngữ:** Bấm nút **`[ 🇻🇳 VI | 🇬🇧 EN ]`** để kiểm tra tính năng đa ngôn ngữ toàn trang web.

---

## 🔗 Link repository BTH1:
👉 **[https://github.com/TrNguyeen-et/LTW_Lab1](https://github.com/TrNguyeen-et/LTW_Lab1)**

---

## BTH2 — GIAI ĐOẠN BACKEND API & DATABASE

Đây là giai đoạn tiếp nối BTH1: bổ sung backend ASP.NET Core Web API, kết nối cơ sở dữ liệu bằng Entity Framework Core, tạo migration và cho frontend gửi request bằng Axios.

### Nội dung đã thực hiện

- Tạo project Web API trong `backend/`, dùng ASP.NET Core và EF Core 10.
- Khai báo các entity và `BlogDbContext` cho bài viết, danh mục, người dùng và bình luận.
- Dùng SQLite để đơn giản hóa việc chạy tại máy cá nhân. Connection string nằm trong `backend/appsettings.json`; file database `devblog.db` được tạo cục bộ và không commit.
- Tạo migration `InitialCreate` trong `backend/Migrations/` và áp dụng để tạo schema database.
- Tạo các endpoint CRUD bằng controller:

| Tài nguyên | Endpoint | Phương thức |
|---|---|---|
| Bài viết | `/api/posts` và `/api/posts/{id}` | GET, POST, PUT, DELETE |
| Danh mục | `/api/categories` và `/api/categories/{id}` | GET, POST, PUT, DELETE |
| Tài khoản | `/api/users` và `/api/users/{id}` | GET, POST, PUT, DELETE |
| Bình luận | `/api/posts/{postId}/comments` và `/api/posts/{postId}/comments/{id}` | GET, POST, PUT, DELETE |

- Khai báo Axios client và các hàm gọi CRUD trong `src/services/api.js`. Toàn bộ luồng bài viết, bình luận, danh mục và người dùng đã kết nối và đồng bộ với backend qua `src/context/BlogContext.jsx`.
- Cấu hình CORS cho Vite tại cổng 3000. API chạy tại `http://localhost:5030`; OpenAPI JSON ở `/openapi/v1.json`.

### Khởi chạy dự án

Terminal 1 — backend, chạy từ thư mục gốc:

```powershell
dotnet run --project backend/backend.csproj
```

Terminal 2 — frontend, chạy từ thư mục gốc:

```powershell
npm install
npm run dev
```

Mở `http://localhost:3000` sau khi cả hai tiến trình đã khởi động. Lần đầu chạy, cập nhật schema database trước bằng `dotnet ef database update --project backend/backend.csproj --startup-project backend/backend.csproj`.

### Tạo và áp dụng migration mới

Khi thay đổi entity hoặc cấu hình model, chạy từ thư mục gốc:

```powershell
dotnet ef migrations add TenMigration --project backend/backend.csproj --startup-project backend/backend.csproj
dotnet ef database update --project backend/backend.csproj --startup-project backend/backend.csproj
```

Có thể đổi URL backend bằng biến môi trường frontend `VITE_API_URL` (ví dụ `http://localhost:5030/api`).

> **Phạm vi hiện tại:** Đây là bản học tập kết hợp BTH1 + BTH2 + BTH3 dùng SQLite cục bộ và xác thực qua SHA256 + React Context/`localStorage` (chưa dùng JWT/cookie bảo mật production).

---

## BTH3 — KẾT HỢP BTH1 & BTH2: LUỒNG ĐĂNG KÝ, ĐĂNG NHẬP HOÀN CHỈNH

Kết hợp giao diện React (BTH1) và Backend ASP.NET Core + EF Core + SQLite (BTH2) để xây dựng luồng xác thực người dùng hoàn chỉnh từ Frontend đến Database:

### Những phần đã bổ sung trong BTH3

1. **Backend Auth API (`backend/Controllers/AuthController.cs`):**
   - `POST /api/auth/register`:
     - **Validate dữ liệu đầu vào:** kiểm tra định dạng Email (`[EmailAddress]`), Password bắt buộc và tối thiểu 6 ký tự (`[MinLength(6)]`), kiểm tra trùng Email trong DB (`409 Conflict` nếu đã tồn tại).
     - **Lưu vào DB:** băm mật khẩu bằng SHA256 và lưu bản ghi `AppUser` mới vào SQLite thông qua `BlogDbContext`.
   - `POST /api/auth/login`:
     - **Validate & Query DB:** kiểm tra Email/Password hợp lệ, truy vấn bảng `Users` trong SQLite theo email và đối chiếu `PasswordHash`.
     - Trả về `401 Unauthorized` nếu sai thông tin, hoặc `200 OK` kèm thông tin user công khai (ẩn `PasswordHash`) nếu đăng nhập thành công.
   - `PUT /api/auth/change-password`:
     - Kiểm tra mật khẩu hiện tại trong DB và cập nhật `PasswordHash` mới.

2. **Frontend Axios + Validate + Context & `localStorage`:**
   - **Axios Auth Service (`src/services/api.js`):** bổ sung `authApi` gồm `register`, `login`, `changePassword`.
   - **Validate phía Client (`src/pages/Register.jsx`, `src/pages/Login.jsx`, `src/pages/UserProfile.jsx`):** kiểm tra định dạng email, độ dài mật khẩu ($\ge$ 6 ký tự), xác nhận mật khẩu trùng khớp và hiển thị thông báo lỗi/thành công trả về từ server.
   - **Quản lý phiên đăng nhập (`src/context/BlogContext.jsx`):**
     - `register()` và `login()` gọi API bất đồng bộ tới backend; khi thành công sẽ lưu thông tin user vào **React Context (`currentUser`)** và **`localStorage` (`devblog_current_user`)**.
     - Khi tải lại trang (F5), `BlogContext` tự khôi phục phiên đăng nhập từ `localStorage` để giữ trạng thái người dùng trên Navbar, trang `/profile`, chức năng bình luận và trang `/admin`.
     - `logout()` xóa `currentUser` khỏi Context và `localStorage`.

3. **Đồng bộ đầy đủ Categories & Users qua API (`src/context/BlogContext.jsx`):**
   - Bổ sung đồng bộ `categoriesApi` và `usersApi` (GET, POST, PUT, DELETE) với backend SQLite bên cạnh `postsApi` và `commentsApi`.

### Bảng API Xác thực (BTH3)

| Chức năng | Endpoint | Phương thức | Mô tả |
|---|---|---|---|
| Đăng ký | `/api/auth/register` | `POST` | Validate email/password, kiểm tra trùng email, lưu user vào DB |
| Đăng nhập | `/api/auth/login` | `POST` | Query DB theo email, kiểm tra mật khẩu, trả về user |
| Đổi mật khẩu | `/api/auth/change-password` | `PUT` | Xác thực mật khẩu cũ và cập nhật mật khẩu mới trong DB |

### Cách kiểm thử nhanh BTH3

1. Khởi chạy cả Backend (`http://localhost:5030`) và Frontend (`http://localhost:3000`).
2. Vào **`/register`**, nhập Email + Mật khẩu ($\ge$ 6 ký tự) và các thông tin cá nhân $\rightarrow$ Nhấn Đăng ký $\rightarrow$ User mới được lưu vào `devblog.db` và tự động đăng nhập.
3. Nhấn **Đăng xuất** trên Navbar, vào **`/login`**, thử nhập sai mật khẩu (báo lỗi `401`), sau đó nhập đúng Email + Mật khẩu vừa đăng ký $\rightarrow$ Đăng nhập thành công, F5 trang vẫn giữ phiên đăng nhập nhờ `Context` + `localStorage`.
