require('dotenv').config();
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const fortuneSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    text: { type: String, required: true }
});

const Fortune = mongoose.model('fortune', fortuneSchema);

async function seedFortunes() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URL);
        console.log('Connected successfully!');

        const filePath = path.join(__dirname, '../js/fortunes.json');
        const rawData = fs.readFileSync(filePath, 'utf-8');
        const fortunes = JSON.parse(rawData);

        console.log(`Found ${fortunes.length} fortunes in fortunes.json`);

        // ล้างข้อมูลเดิมออกก่อนเพื่อไม่ให้เกิด id ซ้ำ
        await Fortune.deleteMany({});
        console.log('Cleared existing fortunes in collection.');

        // นำเข้าข้อมูลใหม่ทั้งหมด
        await Fortune.insertMany(fortunes);
        console.log(`Successfully seeded ${fortunes.length} fortunes into MongoDB!`);

    } catch (error) {
        console.error('Error seeding fortunes:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}

seedFortunes();
