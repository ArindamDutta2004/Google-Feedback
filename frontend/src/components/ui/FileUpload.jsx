import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUploadCloud, FiX, FiFile } from 'react-icons/fi';
import { useAppStore } from '../../store/useAppStore';
import { formatFileSize } from '../../lib/utils';

export default function FileUpload({ files, setFiles, uploadProgress = 0, isUploading = false }) {
  const { isDarkMode } = useAppStore();
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragOut = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const addFiles = useCallback(
    (newFiles) => {
      const validFiles = newFiles.filter((file) => {
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
        const maxSize = 5 * 1024 * 1024;
        return validTypes.includes(file.type) && file.size <= maxSize;
      });

      const totalFiles = files.length + validFiles.length;
      if (totalFiles > 5) {
        validFiles.splice(5 - files.length);
      }

      if (validFiles.length > 0) {
        setFiles([...files, ...validFiles]);
      }
    },
    [files, setFiles],
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);
      handleDrag(e);
      addFiles(Array.from(e.dataTransfer.files));
    },
    [addFiles, handleDrag],
  );

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const isImage = (file) => file.type.startsWith('image/');

  return (
    <div className="upload-stack">
      <motion.div
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="upload-dropzone relative rounded-[24px] border-2 border-dashed cursor-pointer transition-all duration-200 text-center"
        style={{
          borderColor: isDragActive ? '#1a73e8' : isDarkMode ? '#5f6368' : '#dadce0',
          backgroundColor: isDragActive ? (isDarkMode ? 'rgba(66, 133, 244, 0.1)' : 'rgba(66, 133, 244, 0.05)') : isDarkMode ? '#2d2d2d' : '#f8f9fa',
        }}
        whileHover={{ borderColor: '#1a73e8' }}
        animate={isDragActive ? { scale: 1.01 } : { scale: 1 }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
          onChange={(e) => addFiles(Array.from(e.target.files))}
          className="hidden"
        />

        <div className="upload-dropzone__content">
          <div
            className="upload-dropzone__icon"
            style={{
              backgroundColor: isDragActive ? 'rgba(26, 115, 232, 0.14)' : isDarkMode ? '#3c3c3c' : '#ffffff',
              color: isDragActive ? '#1a73e8' : isDarkMode ? '#e8eaed' : '#1a73e8',
            }}
          >
            <FiUploadCloud
              className="transition-colors"
              style={{
                fontSize: 28,
                color: isDragActive ? '#1a73e8' : isDarkMode ? '#cdd1d4' : '#1a73e8',
              }}
            />
          </div>
          <p className="text-base font-semibold" style={{ color: isDarkMode ? '#e8eaed' : '#202124' }}>
            {isDragActive ? 'Drop files here' : 'Drag and drop files here'}
          </p>
          <p className="text-sm" style={{ color: isDarkMode ? '#c1c5ca' : '#5f6368', lineHeight: 1.5 }}>
            Upload screenshots or PDFs, or click to browse from your device.
          </p>
          <p className="text-xs font-medium" style={{ color: isDarkMode ? '#9aa0a6' : '#727785', lineHeight: 1.5 }}>
            JPEG, PNG, GIF, WebP, PDF | Max 5MB each | Up to 5 files
          </p>
        </div>
      </motion.div>

      {isUploading && (
        <div className="upload-progress" style={{ backgroundColor: isDarkMode ? '#2d2d2d' : '#e8f0fe' }}>
          <motion.div
            className="h-1.5 rounded-full"
            style={{ backgroundColor: '#1a73e8' }}
            initial={{ width: 0 }}
            animate={{ width: `${uploadProgress}%` }}
            transition={{ duration: 0.3 }}
          />
          <p className="text-xs text-center py-2" style={{ color: '#1a73e8' }}>
            Uploading... {uploadProgress}%
          </p>
        </div>
      )}

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="upload-previews"
          >
            {files.map((file, index) => (
              <motion.div
                key={`${file.name}-${index}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              className="relative group rounded-xl overflow-hidden border"
              style={{
                  width: 96,
                  height: 96,
                  borderColor: isDarkMode ? '#5f6368' : '#dadce0',
                }}
              >
                {isImage(file) ? (
                  <img src={URL.createObjectURL(file)} alt={file.name} className="w-full h-full object-cover" />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center"
                    style={{ backgroundColor: isDarkMode ? '#2d2d2d' : '#f1f3f4' }}
                  >
                    <FiFile className="text-xl mb-1" style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368' }} />
                    <span className="text-[10px] px-1 truncate w-full text-center" style={{ color: isDarkMode ? '#9aa0a6' : '#5f6368' }}>
                      {file.name}
                    </span>
                  </div>
                )}

                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
                  whileTap={{ scale: 0.9 }}
                >
                  <FiX className="text-white text-xs" />
                </motion.button>

                <div className="absolute bottom-0 left-0 right-0 py-0.5 text-center text-[9px] text-white" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                  {formatFileSize(file.size)}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
