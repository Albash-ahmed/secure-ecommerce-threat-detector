import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Upload, Download, Trash2, File, Cloud } from 'lucide-react';

function CloudStorage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/files');
      setFiles(response.data.files);
    } catch (error) {
      showMessage('Failed to load files', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/api/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      showMessage('File uploaded successfully!', 'success');
      fetchFiles();
    } catch (error) {
      showMessage(error.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDownload = async (fileId, filename) => {
    try {
      const response = await api.get(`/api/files/${fileId}/download`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showMessage('Download failed', 'error');
    }
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      await api.delete(`/api/files/${fileId}`);
      showMessage('File deleted successfully', 'success');
      fetchFiles();
    } catch (error) {
      showMessage('Delete failed', 'error');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Cloud size={40} />
        <h1 style={{ margin: 0 }}>Cloud Storage</h1>
      </div>

      {message && (
        <div className={`alert alert-${messageType}`}>
          {message}
        </div>
      )}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Upload File</h3>
        <div className="file-upload-area">
          <input
            type="file"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            id="fileInput"
            disabled={uploading}
          />
          <label
            htmlFor="fileInput"
            style={{ cursor: uploading ? 'not-allowed' : 'pointer', display: 'block' }}
          >
            <Upload size={40} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
            <h3>{uploading ? 'Uploading...' : 'Click to upload or drag and drop'}</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Supported: PDF, Images, Documents, ZIP (Max 10MB)
            </p>
          </label>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1.5rem' }}>Your Files</h3>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading files...</p>
          </div>
        ) : files.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📁</div>
            <h3>No files uploaded</h3>
            <p>Upload your first file to get started</p>
          </div>
        ) : (
          <div className="file-list">
            {files.map((file) => (
              <div key={file.id} className="file-item">
                <div className="file-info">
                  <File size={24} color="var(--primary)" />
                  <div>
                    <div style={{ fontWeight: '600' }}>{file.original_filename}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {formatFileSize(file.file_size)} • {new Date(file.upload_date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="file-actions">
                  <button
                    onClick={() => handleDownload(file.id, file.original_filename)}
                    className="btn btn-primary"
                    style={{ padding: '0.5rem 1rem' }}
                  >
                    <Download size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(file.id)}
                    className="btn btn-danger"
                    style={{ padding: '0.5rem 1rem' }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CloudStorage;
