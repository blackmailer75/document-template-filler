const MAX_FILE_SIZE = 3 * 1024 * 1024;

export function validateFileSize(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `Файл "${file.name}" превышает максимальный размер 3 МБ. Текущий размер: ${(file.size / 1024 / 1024).toFixed(2)} МБ`
    };
  }
  return { valid: true };
}

export function validateFileType(file: File): { valid: boolean; error?: string } {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  const allowedExtensions = ['.pdf', '.docx'];
  const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  
  if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
    return {
      valid: false,
      error: `Неподдерживаемый формат файла "${file.name}". Разрешены только PDF и DOCX.`
    };
  }
  
  return { valid: true };
}

export function validateFile(file: File): { valid: boolean; error?: string } {
  const sizeValidation = validateFileSize(file);
  if (!sizeValidation.valid) {
    return sizeValidation;
  }
  
  const typeValidation = validateFileType(file);
  if (!typeValidation.valid) {
    return typeValidation;
  }
  
  return { valid: true };
}
