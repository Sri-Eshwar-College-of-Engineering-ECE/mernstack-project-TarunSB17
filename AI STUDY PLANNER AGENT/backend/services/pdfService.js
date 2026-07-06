const fs = require('fs');
const path = require('path');

async function extractText(filePath) {
  try {
    // Dynamic import of pdf-parse
    const pdfParse = require('pdf-parse');
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found');
    }

    // Read the PDF file
    const dataBuffer = fs.readFileSync(filePath);
    
    // Extract text from PDF
    const data = await pdfParse(dataBuffer);
    
    return data.text;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

module.exports = {
  extractText
};
