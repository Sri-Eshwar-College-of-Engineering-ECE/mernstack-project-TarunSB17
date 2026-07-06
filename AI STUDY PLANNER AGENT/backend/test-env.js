require('dotenv').config();

console.log('Testing environment variables:');
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? 'EXISTS' : 'MISSING');
console.log('MONGO_URI:', process.env.MONGO_URI ? 'EXISTS' : 'MISSING');
console.log('PORT:', process.env.PORT || 'MISSING');

if (process.env.GEMINI_API_KEY) {
  console.log('Gemini API key length:', process.env.GEMINI_API_KEY.length);
  console.log('First 10 chars:', process.env.GEMINI_API_KEY.substring(0, 10) + '...');
}
