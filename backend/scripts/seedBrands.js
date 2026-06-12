import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Brand from '../models/Brand.js';

dotenv.config();

const brands = [
  {
    name: '맥도날드',
    logo: '🍔',
    description: '세계적인 패스트푸드 브랜드',
    category: '패스트푸드',
    reviewCount: 45,
    averageRating: 3.8
  },
  {
    name: '스타벅스',
    logo: '☕',
    description: '프리미엄 커피 전문점',
    category: '카페',
    reviewCount: 62,
    averageRating: 4.2
  },
  {
    name: 'GS25',
    logo: '🏪',
    description: '편의점 알바 정보',
    category: '편의점',
    reviewCount: 38,
    averageRating: 3.5
  },
  {
    name: '메가커피',
    logo: '☕',
    description: '저가 커피 전문점',
    category: '카페',
    reviewCount: 29,
    averageRating: 3.9
  },
  {
    name: '파리바게트',
    logo: '🥐',
    description: '베이커리 카페',
    category: '베이커리',
    reviewCount: 34,
    averageRating: 4.1
  }
];

async function seedBrands() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB 연결됨');
    
    // 기존 브랜드 삭제
    await Brand.deleteMany({});
    console.log('🗑️ 기존 브랜드 삭제됨');
    
    // 새 브랜드 추가
    const createdBrands = await Brand.insertMany(brands);
    console.log(`✅ ${createdBrands.length}개의 브랜드가 추가되었습니다.`);
    
    createdBrands.forEach(brand => {
      console.log(`  - ${brand.logo} ${brand.name} (⭐ ${brand.averageRating})`);
    });
    
    await mongoose.connection.close();
    console.log('✅ 연결 종료');
  } catch (error) {
    console.error('❌ 시드 오류:', error);
    process.exit(1);
  }
}

seedBrands();