# ระบบลงทะเบียนเข้าร่วมพิธีถวายพระเพลิงพระบรมศพ
สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง — เทศบาลตำบลคลองตำหรุ อ.เมืองชลบุรี จ.ชลบุรี
วันพุธที่ 16 ธันวาคม 2569 เวลา 12.00-12.30 น. ณ สนามหน้าศาลากลางจังหวัดชลบุรี

- Frontend: `index.html` (GitHub Pages)
- Backend: `Code.gs` (Google Apps Script) → Google Sheet ชีต `ลงทะเบียน`

## ติดตั้ง
1. Google Sheet → ส่วนขยาย → Apps Script → วาง `Code.gs`
2. Deploy → New deployment → Web app (Execute as: Me, Access: Anyone) → คัดลอก URL `/exec`
3. แก้ `API_URL` ใน `index.html` เป็น URL นั้น
4. GitHub → Settings → Pages → Branch `main` / root
