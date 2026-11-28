// Script tạo danh sách link mời cưới cá nhân hóa
// Cách dùng: node generate-links.js "Anh Nam, Chị Lan, Bạn Tuấn"
// Hoặc truyền danh sách qua file / stdin

const BASE_URL = 'https://manhnguyen1789.github.io/thiep-cuoi/';

function generate(input) {
  if (!input) {
    console.log('Cách dùng: node generate-links.js "Tên 1, Tên 2\nTên 3"');
    return;
  }
  const names = input.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
  console.log(`\n=== TẠO THÀNH CÔNG ${names.length} LINK MỜI CƯỚI ===\n`);
  names.forEach((name, i) => {
    const url = `${BASE_URL}?guest=${encodeURIComponent(name)}`;
    console.log(`${i + 1}. ${name}:`);
    console.log(`   ${url}\n`);
  });
}

const arg = process.argv.slice(2).join(' ');
if (arg) {
  generate(arg);
} else {
  generate("Anh Tuấn, Chị Mai\nGia đình Bác Thành");
}
