import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: buffer });
    const textResult = await parser.getText();
    return textResult.text;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Не удалось извлечь текст из PDF файла');
  }
}

export async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
  try {
    const zip = new PizZip(buffer);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });
    
    const text = doc.getFullText();
    return text;
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error('Не удалось извлечь текст из DOCX файла');
  }
}

export async function extractPlaceholdersFromDOCX(buffer: Buffer): Promise<string[]> {
  try {
    const zip = new PizZip(buffer);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });
    
    const text = doc.getFullText();
    
    const placeholderRegex = /\{([^}]+)\}/g;
    const matches = text.matchAll(placeholderRegex);
    const placeholders = new Set<string>();
    
    for (const match of matches) {
      placeholders.add(match[1]);
    }
    
    return Array.from(placeholders);
  } catch (error) {
    console.error('Error extracting placeholders:', error);
    throw new Error('Не удалось извлечь плейсхолдеры из шаблона');
  }
}

export async function fillDOCXTemplate(
  templateBuffer: Buffer,
  data: Record<string, string>
): Promise<Buffer> {
  try {
    const zip = new PizZip(templateBuffer);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });
    
    doc.render(data);
    
    const buffer = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });
    
    return buffer;
  } catch (error) {
    console.error('Error filling template:', error);
    throw new Error('Не удалось заполнить шаблон');
  }
}
