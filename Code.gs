/**
 * ระบบลงทะเบียนเข้าร่วมพิธีถวายพระเพลิงพระบรมศพ
 * เทศบาลตำบลคลองตำหรุ อำเภอเมืองชลบุรี จังหวัดชลบุรี
 */
const SPREADSHEET_ID = '1jeBoHz5o7l3IsKzh1GA14AZPhPpbjhOQdHmfEuNDamc';
const SHEET_NAME = 'ลงทะเบียน';
const MAX_NAMES = 40;
const HEADERS = ['วันเวลาที่ลงทะเบียน', 'รหัสลงทะเบียน', 'ชื่อบริษัท', 'ลำดับ', 'ชื่อ - สกุล', 'เบอร์โทรศัพท์'];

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
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getRange(1, 4).getValue() !== HEADERS[3]) { // ตั้งหัวตารางใหม่ (ล้างข้อมูลทดสอบรูปแบบเดิม)
    sh.clear();
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#222').setFontColor('#fff');
    sh.setFrozenRows(1);
    sh.getRange('F:F').setNumberFormat('@'); // เก็บเบอร์โทรเป็นข้อความ (ไม่ตัดเลข 0)
  }
  return sh;
}

function submitRegistration(data) {
  const company = String(data.company || '').trim();
  const people = (data.people || [])
    .map(p => ({ name: String(p.name || '').trim(), phone: String(p.phone || '').replace(/[^0-9]/g, '') }))
    .filter(p => p.name || p.phone);

  if (!company) throw new Error('กรุณากรอกชื่อบริษัท');
  if (people.length === 0) throw new Error('กรุณากรอกชื่อ - สกุล และเบอร์โทรศัพท์ อย่างน้อย 1 คน');
  if (people.length > MAX_NAMES) throw new Error('ลงทะเบียนได้ไม่เกิน ' + MAX_NAMES + ' คน');
  people.forEach((p, i) => {
    if (!p.name) throw new Error('กรุณากรอกชื่อ - สกุล ลำดับที่ ' + (i + 1));
    if (!/^0\d{8,9}$/.test(p.phone)) throw new Error('เบอร์โทรศัพท์ลำดับที่ ' + (i + 1) + ' ไม่ถูกต้อง');
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sh = getSheet_();
    const now = new Date();
    const regId = 'REG-' + Utilities.formatDate(now, 'Asia/Bangkok', 'yyMMddHHmmss') +
                  '-' + Math.floor(Math.random() * 900 + 100);
    const rows = people.map((p, i) => [now, regId, company, i + 1, p.name, p.phone]);
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    return { regId: regId, count: people.length, total: sh.getLastRow() - 1 };
  } finally {
    lock.releaseLock();
  }
}
