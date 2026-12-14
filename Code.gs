/**
 * ระบบลงทะเบียนเข้าร่วมพิธีถวายพระเพลิงพระบรมศพ
 * เทศบาลตำบลคลองตำหรุ อำเภอเมืองชลบุรี จังหวัดชลบุรี
 */
const SPREADSHEET_ID = '1jeBoHz5o7l3IsKzh1GA14AZPhPpbjhOQdHmfEuNDamc';
const SHEET_NAME = 'ลงทะเบียน';
const MAX_NAMES = 40;
const HEADERS = ['วันเวลาที่ลงทะเบียน', 'รหัสลงทะเบียน', 'ชื่อบริษัท', 'เบอร์โทรศัพท์', 'ลำดับ', 'ชื่อ - สกุล'];

function doGet() {
  return json_({ ok: true, message: 'Registration API is running' });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const r = submitRegistration(data);
    return json_(Object.assign({ ok: true }, r));
  } catch (err) {
    return json_({ ok: false, error: err.message });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#222').setFontColor('#fff');
    sh.setFrozenRows(1);
    sh.getRange('D:D').setNumberFormat('@'); // เก็บเบอร์โทรเป็นข้อความ (ไม่ตัดเลข 0)
  }
  return sh;
}

function submitRegistration(data) {
  const company = String(data.company || '').trim();
  const phone = String(data.phone || '').replace(/[^0-9]/g, '');
  const names = (data.names || []).map(n => String(n).trim()).filter(n => n);

  if (!company) throw new Error('กรุณากรอกชื่อบริษัท');
  if (!/^0\d{8,9}$/.test(phone)) throw new Error('เบอร์โทรศัพท์ไม่ถูกต้อง (9-10 หลัก ขึ้นต้นด้วย 0)');
  if (names.length === 0) throw new Error('กรุณากรอกชื่อ - สกุล อย่างน้อย 1 คน');
  if (names.length > MAX_NAMES) throw new Error('ลงทะเบียนได้ไม่เกิน ' + MAX_NAMES + ' คน');

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sh = getSheet_();
    const now = new Date();
    const regId = 'REG-' + Utilities.formatDate(now, 'Asia/Bangkok', 'yyMMddHHmmss') +
                  '-' + Math.floor(Math.random() * 900 + 100);
    const rows = names.map((n, i) => [now, regId, company, phone, i + 1, n]);
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    return { regId: regId, count: names.length, total: sh.getLastRow() - 1 };
  } finally {
    lock.releaseLock();
  }
}
