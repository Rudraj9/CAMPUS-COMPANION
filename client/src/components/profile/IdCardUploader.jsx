import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Loader2, FileImage } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';

const IdCardUploader = ({ currentImage, onUploadSuccess }) => {
  const [preview, setPreview] = useState(currentImage || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
      setError('Only JPEG, JPG, and PNG images are allowed');
      return;
    }

    // Validate file size (1MB)
    if (file.size > 1024 * 1024) {
      setError('File must be under 1MB');
      return;
    }

    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload file
    uploadFile(file);
  };

  const uploadFile = async (file) => {
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axiosInstance.post('/profile/upload-id-card', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.collegeIdCard) {
        setPreview(response.data.collegeIdCard);
        if (onUploadSuccess) {
          onUploadSuccess(response.data.collegeIdCard, response.data.user);
        }
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.message || 'Failed to upload ID card');
      // Revert preview on error
      setPreview(currentImage);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* ID Card Preview */}
      {preview ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative border-2 border-gray-300 rounded-lg p-4 bg-gray-50"
        >
          <div className="relative">
            <img
              src={preview}
              alt="ID Card"
              className="w-full max-w-md mx-auto rounded-lg shadow-md"
            />
            {uploading && (
              <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                <Loader2 className="text-white animate-spin" size={32} />
              </div>
            )}
          </div>
          <div className="flex justify-center gap-2 mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFileSelect}
              className="hidden"
              id="id-card-upload"
              disabled={uploading}
            />
            <label
              htmlFor="id-card-upload"
              className={`inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg cursor-pointer hover:bg-blue-600 transition-colors ${
                uploading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Upload size={18} />
              {uploading ? 'Uploading...' : 'Replace ID Card'}
            </label>
            <button
              onClick={handleRemove}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
            >
              <X size={18} />
              Remove
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center"
        >
          <FileImage className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 mb-4">No ID card uploaded</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            onChange={handleFileSelect}
            className="hidden"
            id="id-card-upload"
            disabled={uploading}
          />
          <label
            htmlFor="id-card-upload"
            className={`inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg cursor-pointer hover:bg-blue-600 transition-colors ${
              uploading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Upload size={18} />
            {uploading ? 'Uploading...' : 'Upload ID Card'}
          </label>
        </motion.div>
      )}

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm"
        >
          {error}
        </motion.div>
      )}

      {/* File Size Info */}
      <p className="text-xs text-gray-500 text-center">
        Maximum file size: 1MB. Supported formats: JPEG, JPG, PNG
      </p>
    </div>
  );
};

export default IdCardUploader;

