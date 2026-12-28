# Kho app webOS

Thêm link này trong Homebrew Channel (Settings, Add repository):

```
https://raw.githubusercontent.com/trieutv5555/homebrew/main/apps.json
```

## App trong kho

<!-- apps -->
| App | Bản | Cập nhật |
|---|---|---|
| Embed List | 0.10.16 | [Tải file .ipk lên](https://github.com/trieutv5555/homebrew/upload/main/apps/embed-list) |
| YouTube AdFree Whitelist | 1.503.2 | [Tải file .ipk lên](https://github.com/trieutv5555/homebrew/upload/main/apps/youtube-adfree-whitelist) |
| YouTube Whitelist | 1.1.0 | [Tải file .ipk lên](https://github.com/trieutv5555/homebrew/upload/main/apps/youtube-whitelist) |
<!-- /apps -->

## Cập nhật app

1. Bấm **Tải file .ipk lên** ở bảng trên, chọn file `.ipk` mới rồi bấm **Commit changes**.
2. Chờ khoảng một phút. GitHub tự xoá bản cũ và cập nhật kho.

Số phiên bản trong file `.ipk` phải cao hơn bản cũ.

## Thêm app mới

Mở `https://github.com/trieutv5555/homebrew/upload/main/apps/ten-app` (thay `ten-app`), rồi làm như trên. Tên, mô tả và icon được lấy từ file `.ipk`, sửa lại được trong `app.json` và `icon.png` của app.

## Gỡ app

Xoá thư mục của app trong `apps/`.

Nếu tab **Actions** báo đỏ, mở lần chạy đó để xem lý do. Kho vẫn giữ nguyên bản đang có.
