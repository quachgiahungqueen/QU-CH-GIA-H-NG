import React, { useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onFileError: (message: string) => void;
  previewUrl: string | null;
  disabled: boolean;
}

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);


const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, onFileError, previewUrl, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
      if (allowedTypes.includes(file.type)) {
        onFileSelect(file);
      } else {
        onFileError('Tệp không hợp lệ. Vui lòng chọn tệp PNG, JPG hoặc WEBP.');
      }
    }
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`relative w-full max-w-2xl mx-auto border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${disabled ? 'cursor-not-allowed bg-gray-800/50' : 'cursor-pointer border-gray-600 hover:border-cyan-400 hover:bg-gray-800'}`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
        disabled={disabled}
      />
      {previewUrl ? (
        <div className="relative">
          <img src={previewUrl} alt="Preview" className="mx-auto max-h-64 rounded-lg object-contain" />
           <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg opacity-0 hover:opacity-100 transition-opacity">
            <p className="text-white text-lg font-semibold">Chọn ảnh khác</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center space-y-4 text-gray-400">
          <UploadIcon />
          <p className="font-semibold text-lg">Kéo và thả hoặc nhấp để tải lên</p>
          <p className="text-sm">PNG, JPG, WEBP</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;