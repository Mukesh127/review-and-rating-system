import React, { useRef, useState } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import styles from './ImageUpload.module.css';

const ImageUpload = ({ value, onChange, error }) => {
  const fileInputRef = useRef(null);
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file.');
        return;
      }
      // Create a local blob url for preview
      const previewUrl = URL.createObjectURL(file);
      onChange({ file, previewUrl, caption: value?.caption || '' });
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const previewUrl = URL.createObjectURL(file);
      onChange({ file, previewUrl, caption: value?.caption || '' });
    }
  };

  const handleRemove = () => {
    if (value?.previewUrl) {
      URL.revokeObjectURL(value.previewUrl);
    }
    onChange(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCaptionChange = (e) => {
    onChange({ ...value, caption: e.target.value });
  };

  return (
    <div className={styles.container}>
      {!value?.previewUrl ? (
        <div 
          className={`${styles.dropzone} ${error ? styles.error : ''}`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud size={32} className={styles.icon} />
          <p className={styles.text}>Click or drag image here to upload</p>
          <p className={styles.subtext}>JPG, PNG, GIF up to 5MB</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            style={{ display: 'none' }} 
          />
        </div>
      ) : (
        <div className={styles.previewContainer}>
          <div className={styles.imageWrapper}>
            <img src={value.previewUrl} alt="Preview" className={styles.previewImage} />
            <button className={styles.removeBtn} onClick={handleRemove} title="Remove image">
              <X size={16} />
            </button>
          </div>
          <div className={styles.captionWrapper}>
            <label className={styles.captionLabel}>Image Caption (Mandatory) <span className={styles.asterisk}>*</span></label>
            <input 
              type="text" 
              value={value.caption || ''} 
              onChange={handleCaptionChange} 
              placeholder="Provide a descriptive caption for this image..."
              className={`${styles.captionInput} ${(error && !value.caption) ? styles.inputError : ''}`}
            />
            {error && !value.caption && <span className={styles.errorText}>Caption is required</span>}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
