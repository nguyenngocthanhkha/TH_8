const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// BƯỚC 1: Tạo thư mục uploads nếu chưa có (Để không bị lỗi ENOENT)
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// BƯỚC 2: Cấu hình Storage (Nơi lưu và tên file)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Lưu vào thư mục uploads
    },
    filename: (req, file, cb) => {
        // Đặt tên file = Tên gốc + Thời gian để tránh trùng lặp
        cb(null, Date.now() + "-" + file.originalname);
    }
});

// BƯỚC 3: Khởi tạo Multer với giới hạn 17 file
const uploadManyFiles = multer({ storage: storage }).array("many-files", 17);

// BƯỚC 4: Route hiển thị Form (Giao diện)
app.get('/', (req, res) => {
    res.send(`
        <form action="/upload-multiple" method="POST" enctype="multipart/form-data">
            <h3>Chọn tối đa 17 file:</h3>
            <input type="file" name="many-files" multiple>
            <button type="submit">Upload ngay</button>
        </form>
    `);
});

// BƯỚC 5: Route xử lý khi nhấn nút Upload
app.post('/upload-multiple', (req, res) => {
    uploadManyFiles(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === "LIMIT_UNEXPECTED_FILE") {
                return res.send("Lỗi: Vượt quá số lượng 17 file cho phép!");
            }
            return res.send("Lỗi Multer: " + err.message);
        } else if (err) {
            return res.send("Lỗi hệ thống: " + err.message);
        }

        if (!req.files || req.files.length === 0) {
            return res.send("Bạn chưa chọn file nào!");
        }

        res.send(`<h3>Thành công!</h3><p>Đã upload ${req.files.length} file vào thư mục uploads.</p>`);
    });
});

app.listen(PORT, () => {
    console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});