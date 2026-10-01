const path = require('path');

module.exports = (req, res) => {
    // ถอยกลับไปหาไฟล์ Home.html ที่โฟลเดอร์ราก
    res.sendFile(path.join(__dirname, '../../Home.html'));
};
