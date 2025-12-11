# 🚀 Setup VNPay với Ngrok - Hướng dẫn chi tiết

## 📋 Vấn đề hiện tại:
- VNPay Error Code 72: "Không tìm thấy website"
- Nguyên nhân: VNPay không thể truy cập localhost URL
- Giải pháp: Sử dụng ngrok để tạo public URL

## 🛠️ Cách setup:

### Bước 1: Cài đặt ngrok
```bash
# Windows (sử dụng chocolatey)
choco install ngrok

# Hoặc tải từ: https://ngrok.com/download
```

### Bước 2: Đăng ký tài khoản ngrok (miễn phí)
1. Truy cập: https://ngrok.com/
2. Đăng ký tài khoản miễn phí
3. Lấy authtoken từ dashboard

### Bước 3: Cấu hình ngrok
```bash
# Thêm authtoken (chỉ cần làm 1 lần)
ngrok config add-authtoken YOUR_AUTHTOKEN_HERE
```

### Bước 4: Chạy ngrok cho backend
```bash
# Mở terminal mới và chạy:
ngrok http 8080

# Kết quả sẽ hiển thị:
# Forwarding    https://abc123.ngrok-free.app -> http://localhost:8080
```

### Bước 5: Cập nhật .env
```env
# Thay thế URL trong .env với URL ngrok của bạn:
VNPAY_RETURN_URL=https://abc123.ngrok-free.app/api/vnpay/return
```

### Bước 6: Restart backend
```bash
# Restart backend để load .env mới
npm start
```

## 🧪 Test VNPay:
1. Vào Quản lý hóa đơn
2. Chọn Thanh toán → VNPay
3. Sẽ mở VNPay Sandbox chính thức
4. Sử dụng thông tin test: 9704198526191432198 | NGUYEN VAN A | 07/15 | 123456

## ⚠️ Lưu ý:
- Ngrok miễn phí có giới hạn 20,000 requests/tháng
- URL ngrok sẽ thay đổi mỗi khi restart (trừ khi có tài khoản trả phí)
- Nhớ cập nhật .env mỗi khi URL ngrok thay đổi

## 🎯 Kết quả:
✅ VNPay hoạt động bình thường
✅ Không còn Error Code 72
✅ Sử dụng VNPay Sandbox chính thức
✅ Test với tài khoản ảo NCB