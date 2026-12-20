/* =========================================================
   Smiley Coffee — ข้อมูลเมนูและราคา (ใช้ร่วมกันทุกหน้า)
   แก้ราคาที่ไฟล์นี้ไฟล์เดียว หน้าเมนูและหน้าสั่งซื้อจะเปลี่ยนตามทั้งหมด
   ========================================================= */

// ข้อมูลร้าน
var SHOP = {
  name: 'Smiley Coffee',
  line: 'https://line.me/ti/p/~SmileyCoffee',          // แชท LINE ร้าน
  lineman: 'https://www.wongnai.com/delivery/businesses/2894984Nn/order',
  promptpay: '0863376712',                              // เลขพร้อมเพย์ (เบอร์มือถือ หรือเลขบัตรประชาชน 13 หลัก)
  phone: '086-337-6712',
  open: '07:00', close: '17:30',
  api: 'https://script.google.com/macros/s/AKfycbwhbifGIoCmsNOkgsapApLcn0bYq08cvPlRdHW9XnN-A1eKTUY9rVFUNo7xo3tjDOkWPQ/exec'                                              // ลิงก์ระบบหลังบ้าน (Google Apps Script) ใส่ตอนตั้งค่า Dashboard
};

// ระดับความหวาน (เหมือนใน LINE MAN)
var SWEET = ['ไม่หวาน (0%)', 'หวานน้อยมาก (25%)', 'หวานน้อย (50%)', 'หวานปกติ (100%)', 'เพิ่มหวาน'];

// ท็อปปิ้ง: shop = ราคาหน้าร้าน, app = ราคาใน LINE MAN (ยังไม่ทราบ ใส่เท่าหน้าร้านไว้ก่อน)
// group = เลือกได้อย่างเดียวในกลุ่มเดียวกัน
var TOPPINGS = [
  { id: 'lemon',  name: 'มะนาว',          shop: 5,  app: 5,  img: 'images/t1.png' },
  { id: 'oreo',   name: 'โอริโอ้',         shop: 5,  app: 5,  img: 'images/t2.png' },
  { id: 'pearl',  name: 'ไข่มุก',          shop: 5,  app: 5,  img: 'images/t3.png' },
  { id: 'jelly',  name: 'เยลลี่',          shop: 5,  app: 5,  img: 'images/t4.png', group: 'jelly' },
  { id: 'jelly2', name: 'เยลลี่ (เพิ่ม)',   shop: 10, app: 10, img: 'images/t4.png', group: 'jelly' },
  { id: 'yogurt', name: 'โยเกิร์ต',        shop: 10, app: 10, img: 'images/t5.png' },
  { id: 'whip',   name: 'วิปครีม',         shop: 10, app: 10, img: 'images/t6.png', group: 'whip' },
  { id: 'whip2',  name: 'วิปครีม (เพิ่ม)',  shop: 20, app: 20, img: 'images/t6.png', group: 'whip' }
];

// ชื่อในหน้าแรกที่ต่างจากหน้าเมนู
var MENU_ALIAS = { 'ชาไทย': 'ชานมเย็น', 'น้ำแดงโซดา': 'แดงโซดา', 'มะพร้าวนมสด': 'มะพร้าวนมสดปั่น' };

/* เมนู: shop = ราคาหน้าร้าน   app = ราคาในแอป LINE MAN
   c = เย็น   f = ปั่น    (ใส่ null ถ้าไม่มี)
   cat: coffee / tea / soda / special / fruit / app (มีเฉพาะในแอป) */
var MENU = [
    { cat: 'coffee', name: 'เอสเพรสโซ่', emoji: '☕', img: 'images/m1.png', shop: { c: 45, f: null }, app: { c: 65, f: null } },
    { cat: 'coffee', name: 'คาปูชิโน่', emoji: '☕', img: 'images/m2.png', shop: { c: 45, f: null }, app: { c: 65, f: null } },
    { cat: 'coffee', name: 'ลาเต้', emoji: '☕', img: 'images/m3.png', shop: { c: 45, f: null }, app: { c: 65, f: null } },
    { cat: 'coffee', name: 'มอคค่า', emoji: '☕', img: 'images/m4.png', shop: { c: 45, f: null }, app: { c: null, f: null } },
    { cat: 'coffee', name: 'อเมริกาโน่', emoji: '☕', img: 'images/m5.jpg', shop: { c: 45, f: null }, app: { c: 65, f: null } },
    { cat: 'coffee', name: 'อเมริกาโน่น้ำผึ้ง', emoji: '☕', img: 'images/m6.jpg', shop: { c: 50, f: null }, app: { c: null, f: null } },
    { cat: 'coffee', name: 'อเมริกาโน่ น้ำผึ้ง มะนาวสด', emoji: '☕', img: 'images/m7.png', shop: { c: 65, f: null }, app: { c: null, f: null } },
    { cat: 'coffee', name: 'อเมริกาโน่ส้ม', emoji: '☕', img: 'images/m8.jpg', shop: { c: 65, f: null }, app: { c: 85, f: null } },
    { cat: 'tea', name: 'กาแฟโบราณ', emoji: '☕', img: 'images/m9.jpg', imgF: 'images/m9.1.jpg', shop: { c: 25, f: 45 }, app: { c: null, f: null } },
    { cat: 'tea', name: 'ชานมเย็น', emoji: '🧋', img: 'images/m10.jpg', imgF: 'images/m10.1.jpg', shop: { c: 25, f: 45 }, app: { c: 45, f: null } },
    { cat: 'tea', name: 'ชาเขียวนมสด', emoji: '🍵', img: 'images/m11.jpg', imgF: 'images/m11.1.jpg', shop: { c: 25, f: 45 }, app: { c: 45, f: 65 } },
    { cat: 'tea', name: 'โกโก้นมสด', emoji: '🍫', img: 'images/m12.jpg', imgF: 'images/m12.1.jpg', shop: { c: 25, f: 45 }, app: { c: null, f: null } },
    { cat: 'tea', name: 'เนสกาแฟ', emoji: '☕', img: 'images/m13.jpg', imgF: 'images/m13.1.jpg', shop: { c: 25, f: 45 }, app: { c: 45, f: null } },
    { cat: 'tea', name: 'ชาดำเย็น', emoji: '🧋', img: 'images/m14.jpg', imgF: 'images/m14.1.jpg', shop: { c: 25, f: 45 }, app: { c: 40, f: null } },
    { cat: 'tea', name: 'โอวัลตินนมสด', emoji: '🥛', img: 'images/m15.jpg', imgF: 'images/m15.1.jpg', shop: { c: 25, f: 45 }, app: { c: null, f: null } },
    { cat: 'tea', name: 'ไมโลนมสด', emoji: '🥛', img: 'images/m16.jpg', imgF: 'images/m16.1.jpg', shop: { c: 25, f: 45 }, app: { c: null, f: null } },
    { cat: 'tea', name: 'นมชมพู', emoji: '🩷', img: 'images/m17.jpg', imgF: 'images/m17.1.jpg', shop: { c: 25, f: 45 }, app: { c: 45, f: 65 } },
    { cat: 'tea', name: 'นมสดเย็น', emoji: '🥛', img: 'images/m18.jpg', imgF: 'images/m18.1.jpg', shop: { c: 25, f: 45 }, app: { c: 45, f: null } },
    { cat: 'soda', name: 'แดงโซดา', emoji: '🍹', img: 'images/m19.jpg', imgF: 'images/m19.1.jpg', shop: { c: 25, f: 45 }, app: { c: 40, f: null } },
    { cat: 'soda', name: 'เขียวโซดา', emoji: '🍹', img: 'images/m20.jpg', imgF: 'images/m20.1.jpg', shop: { c: 25, f: 45 }, app: { c: null, f: null } },
    { cat: 'soda', name: 'บ๊วยโซดา', emoji: '🍹', img: 'images/m21.jpg', imgF: 'images/m21.1.jpg', shop: { c: 30, f: 45 }, app: { c: null, f: null } },
    { cat: 'soda', name: 'แดงมะนาวโซดา', emoji: '🍹', img: 'images/m22.jpg', imgF: 'images/m22.1.jpg', shop: { c: 30, f: 45 }, app: { c: null, f: null } },
    { cat: 'soda', name: 'บ๊วยมะนาวโซดา', emoji: '🍹', img: 'images/m23.jpg', imgF: 'images/m23.1.jpg', shop: { c: 30, f: 45 }, app: { c: null, f: 75 } },
    { cat: 'soda', name: 'มะนาวสดโซดา', emoji: '🍋', img: 'images/m24.jpg', imgF: 'images/m24.1.jpg', shop: { c: 30, f: 45 }, app: { c: null, f: null } },
    { cat: 'soda', name: 'สตรอเบอร์รี่โซดา', emoji: '🍓', img: 'images/m25.jpg', imgF: 'images/m25.1.jpg', shop: { c: 30, f: 45 }, app: { c: 50, f: null } },
    { cat: 'soda', name: 'ลิ้นจี่โซดา', emoji: '🍹', img: 'images/m26.jpg', imgF: 'images/m26.1.jpg', shop: { c: 30, f: 45 }, app: { c: null, f: null } },
    { cat: 'soda', name: 'กีวี่โซดา', emoji: '🥝', img: 'images/m27.jpg', imgF: 'images/m27.1.jpg', shop: { c: 30, f: 45 }, app: { c: null, f: null } },
    { cat: 'soda', name: 'บลูฮาวาย', emoji: '💙', img: 'images/m28.jpg', imgF: 'images/m28.1.jpg', shop: { c: 30, f: 45 }, app: { c: 50, f: null } },
    { cat: 'special', name: 'M150 ปีโป้ปั่น', emoji: '🥤', img: 'images/m29.jpg', shop: { c: null, f: 45 }, app: { c: null, f: 65 } },
    { cat: 'special', name: 'ยาคูลท์ปีโป้ปั่น', emoji: '🥤', img: 'images/m30.jpg', shop: { c: null, f: 50 }, app: { c: null, f: 70 } },
    { cat: 'special', name: 'เนสวีต้านมสดปั่น', emoji: '🥤', img: 'images/m31.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'special', name: 'นมหมีสีเหลืองปั่น', emoji: '🥤', img: 'images/m32.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'special', name: 'โอรีโอนมสดปั่น', emoji: '🍪', img: 'images/m33.jpg', shop: { c: null, f: 50 }, app: { c: null, f: 70 } },
    { cat: 'special', name: 'โยเกิร์ตปีโป้ปั่น', emoji: '🥤', img: 'images/m34.png', shop: { c: null, f: 50 }, app: { c: null, f: 70 } },
    { cat: 'special', name: 'โกโก้โอรีโอปั่น', emoji: '🍫', img: 'images/m35.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'special', name: 'กาแฟโอรีโอปั่น', emoji: '☕', img: 'images/m36.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'special', name: 'โอวัลตินปั่นภูเขาไฟ', emoji: '🌋', img: 'images/m37.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'special', name: 'น้ำผึ้งมะนาวโซดาปั่น', emoji: '🍯', img: 'images/m38.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'special', name: 'โกโก้ กล้วยหอมทองปั่น', emoji: '🍌', img: 'images/m39.jpg', shop: { c: null, f: 55 }, app: { c: null, f: 75 } },
    { cat: 'fruit', name: 'ส้มปั่น', emoji: '🍊', img: 'images/m40.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'fruit', name: 'แตงโมปั่น', emoji: '🍉', img: 'images/m41.jpg', shop: { c: null, f: 50 }, app: { c: null, f: 65 } },
    { cat: 'fruit', name: 'กล้วยหอมปั่น', emoji: '🍌', img: 'images/m42.jpg', shop: { c: null, f: 50 }, app: { c: null, f: 65 } },
    { cat: 'fruit', name: 'มะนาวปั่น', emoji: '🍋', img: 'images/m43.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'fruit', name: 'เสาวรสปั่น', emoji: '🥭', img: 'images/m44.jpg', shop: { c: null, f: 50 }, app: { c: null, f: null } },
    { cat: 'fruit', name: 'สตอเบอรี่โยเกิร์ต', emoji: '🍓', img: 'images/m45.jpg', shop: { c: null, f: 50 }, app: { c: null, f: 70 } },
    { cat: 'fruit', name: 'กีวี่ปั่น', emoji: '🥝', img: 'images/m46.jpg', shop: { c: null, f: 50 }, app: { c: null, f: 65 } },
    { cat: 'fruit', name: 'มิกซ์เบอร์รี่ปั่น', emoji: '🫐', img: 'images/m47.jpg', shop: { c: null, f: 50 }, app: { c: null, f: 70 } },
    { cat: 'fruit', name: 'มะพร้าวนมสดปั่น', emoji: '🥥', img: 'images/m48.jpg', shop: { c: null, f: 45 }, app: { c: null, f: 65 } },
    { cat: 'app', name: 'อเมริกาโน่ มะพร้าว (สด)', emoji: '🥥', img: 'images/a1.jpg', shop: { c: null, f: null }, app: { c: 85, f: null } },
    { cat: 'app', name: 'ชาเขียวดำ', emoji: '🍵', img: 'images/a2.jpg', shop: { c: null, f: null }, app: { c: 40, f: null } },
    { cat: 'app', name: 'ชามะนาว', emoji: '🍋', img: 'images/a3.jpg', shop: { c: null, f: null }, app: { c: 50, f: null } },
    { cat: 'app', name: 'ชาไทยแก้วโอ่ง (32 oz)', emoji: '🧋', img: 'images/a4.jpg', shop: { c: null, f: null }, app: { c: 50, f: null } },
    { cat: 'app', name: 'เนสกาแฟแก้วโอ่ง (32 oz)', emoji: '☕', img: 'images/a5.jpg', shop: { c: null, f: null }, app: { c: 50, f: null } },
    { cat: 'app', name: 'ชานมไต้หวัน', emoji: '🧋', img: 'images/a6.jpg', shop: { c: null, f: null }, app: { c: 45, f: null } },
    { cat: 'app', name: 'นมสดบราวน์ชูการ์', emoji: '🥛', img: 'images/a7.jpg', shop: { c: null, f: null }, app: { c: 50, f: null } },
    { cat: 'app', name: 'น้ำผึ้งมะนาว', emoji: '🍯', img: 'images/a8.jpg', shop: { c: null, f: null }, app: { c: 45, f: null } },
    { cat: 'app', name: 'แอปเปิ้ลเขียวโซดา', emoji: '🍏', img: 'images/a9.jpg', shop: { c: null, f: null }, app: { c: 50, f: null } },
    { cat: 'app', name: 'บลูเบอรี่โซดา', emoji: '🫐', img: 'images/a10.jpg', shop: { c: null, f: null }, app: { c: 50, f: null } },
    { cat: 'app', name: 'ชาเขียวโอริโอ้ปั่น', emoji: '🍵', img: 'images/a11.jpg', shop: { c: null, f: null }, app: { c: null, f: 70 } },
    { cat: 'app', name: 'เสาวรสโยเกิร์ตปั่น', emoji: '🥭', img: 'images/a12.jpg', shop: { c: null, f: null }, app: { c: null, f: 70 } },
    { cat: 'app', name: 'บลูเบอร์รี่โยเกิร์ตปั่น', emoji: '🫐', img: 'images/a13.jpg', shop: { c: null, f: null }, app: { c: null, f: 70 } },
    { cat: 'app', name: 'นมชมพูปั่น + โอริโอ้', emoji: '🩷', img: 'images/a14.jpg', shop: { c: null, f: null }, app: { c: null, f: 70 } },
    { cat: 'app', name: 'เอสเพรสโซ่ปั่นคาราเมล', emoji: '☕', img: 'images/a15.jpg', shop: { c: null, f: null }, app: { c: null, f: 80 } },
    { cat: 'app', name: 'สตรอเบอร์รี่นมสดปั่น', emoji: '🍓', img: 'images/a16.jpg', shop: { c: null, f: null }, app: { c: null, f: 65 } },
    { cat: 'app', name: 'เผือกปั่นคาราเมล', emoji: '💜', img: 'images/a17.jpg', shop: { c: null, f: null }, app: { c: null, f: 70 } },
    { cat: 'app', name: 'นมสดคาราเมลปั่น', emoji: '🥛', img: 'images/a18.jpg', shop: { c: null, f: null }, app: { c: null, f: 70 } },
];
