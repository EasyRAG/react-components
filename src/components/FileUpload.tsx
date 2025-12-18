// src/components/FileUpload.tsx
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { themeBase, themeMinimalBase } from '../styles/theme';
export interface FileUploadProps {
  // Authentication
  token: string;
  apiUrl?: string;
  
  // Dataset
  datasetId: string;
  
  // Metadata
  metadataBuilder?: (file: File, index: number) => Record<string, any>;
  filters?: Array<{ key: string; match: { value: any } }>;
  
  // Upload options
  maxFiles?: number;
  maxFileSize?: number; // bytes
  accept?: Record<string, string[]>;
  chunkSize?: number;
  chunkOverlap?: number;
  
  // Callbacks
  onUploadStart?: (files: File[]) => void;
  onUploadComplete?: (result: any) => void;
  onUploadError?: (error: Error) => void;
  onUploadProgress?: (progress: number) => void;
  
  // Customization
  className?: string;
  theme?: 'default' | 'minimal' | 'custom';
  customStyles?: {
    container?: string;
    dropzone?: string;
    dropzoneActive?: string;
    fileList?: string;
    button?: string;
    error?: string;
  };
  
  // UI customization
  labels?: {
    dropzone?: string;
    dropzoneActive?: string;
    uploading?: string;
    selectFiles?: string;
  };
  
  // Branding
  showPoweredBy?: boolean;
  poweredByUrl?: string;
}

const DEFAULT_API_URL = 'https://api.easyrag.com/v1';

export const FileUpload: React.FC<FileUploadProps> = ({
  token,
  apiUrl = DEFAULT_API_URL,
  datasetId,
  metadataBuilder,
  filters,
  maxFiles = 10,
  maxFileSize,
  accept,
  chunkSize,
  chunkOverlap,
  onUploadStart,
  onUploadComplete,
  onUploadError,
  onUploadProgress,
  className = '',
  theme = 'default',
  customStyles = {},
  labels = {},
  showPoweredBy = true,
  poweredByUrl = 'https://easyrag.com',
}) => {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!acceptedFiles.length) return;

      setFiles(acceptedFiles);
      setError(null);
      setUploading(true);
      setProgress(0);

      if (onUploadStart) {
        onUploadStart(acceptedFiles);
      }

      try {
        const formData = new FormData();
        formData.append('datasetId', datasetId);

        // Add metadata if provided
        if (metadataBuilder) {
          const meta: Record<string, any> = {};
          acceptedFiles.forEach((file, index) => {
            const value = metadataBuilder(file, index);
            if (value !== undefined && value !== null) {
              meta[file.name] = value;
            }
          });
          if (Object.keys(meta).length > 0) {
            formData.append('metadata', JSON.stringify(meta));
          }
        }

        // Add chunking params if provided
        if (chunkSize) {
          formData.append('chunkSize', String(chunkSize));
        }
        if (chunkOverlap) {
          formData.append('chunkOverlap', String(chunkOverlap));
        }

        // Add files
        acceptedFiles.forEach((file) => {
          formData.append('file', file, file.name);
        });

        const uploadRes = await fetch(`${apiUrl}/files/upload`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const uploadText = await uploadRes.text();
        let uploadData;
        try {
          uploadData = uploadText ? JSON.parse(uploadText) : {};
        } catch (e) {
          throw new Error('Invalid upload response');
        }

        if (!uploadRes.ok) {
          throw new Error(
            uploadData?.error || `Upload failed with status ${uploadRes.status}`
          );
        }

        setProgress(100);
        setUploading(false);

        if (onUploadComplete) {
          onUploadComplete(uploadData);
        }
      } catch (err: any) {
        console.error('FileUpload error', err);
        setUploading(false);
        setError(err.message || 'Upload failed');
        if (onUploadError) {
          onUploadError(err);
        }
      }
    },
    [
      token,
      apiUrl,
      datasetId,
      metadataBuilder,
      chunkSize,
      chunkOverlap,
      onUploadStart,
      onUploadComplete,
      onUploadError,
    ]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    multiple: maxFiles > 1,
    maxFiles,
    maxSize: maxFileSize,
    accept,
  });

  // Theme styles
  const getThemeStyles = () => {
    if (theme === 'custom') {
      return {
        container: customStyles.container || '',
        dropzone: customStyles.dropzone || '',
        dropzoneActive: customStyles.dropzoneActive || '',
        fileList: customStyles.fileList || '',
        button: customStyles.button || '',
        error: customStyles.error || '',
      };
    }

   if (theme === "minimal") {
      return {
        container: themeMinimalBase.section,
        dropzone:
          "border border-slate-200 rounded p-4 cursor-pointer text-center hover:border-slate-400 transition bg-white",
        dropzoneActive: "border-slate-400 bg-slate-50",
        fileList: "mt-3 text-xs text-slate-600",
        button: "text-xs font-medium text-slate-800 hover:underline",
        error: themeMinimalBase.error,
      };
    }

    return {
      container: themeBase.section,
      dropzone:
        "border-2 border-dashed border-tahuna-sands-300 p-6 cursor-pointer text-center hover:border-tahuna-sands-500 transition bg-tahuna-sands-50",
      dropzoneActive: "border-tahuna-sands-900 bg-tahuna-sands-100",
      fileList: "mt-3 text-xs text-slate-600",
      button: "text-xs font-medium text-tahuna-sands-800 hover:underline",
      error: themeBase.error,
    };
  };

  const styles = getThemeStyles();

  const dropzoneLabel = labels.dropzone || 'Drag & drop files here, or click to select files';
  const dropzoneActiveLabel = labels.dropzoneActive || 'Drop the files here...';
  const uploadingLabel = labels.uploading || 'Uploading & indexing...';
  const selectFilesLabel = labels.selectFiles || 'Select Files';

  return (
    <div className={`easyrag-file-upload ${styles.container} ${className}`}>
      <div
        {...getRootProps()}
        className={`${styles.dropzone} ${isDragActive ? styles.dropzoneActive : ''}`}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div>
            <p className="text-sm text-gray-600">{uploadingLabel}</p>
            {progress > 0 && (
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        ) : isDragActive ? (
          isDragReject ? (
            <p className="text-sm text-red-600">Some files are not accepted</p>
          ) : (
            <p className="text-sm text-gray-700">{dropzoneActiveLabel}</p>
          )
        ) : (
          <div>
            <p className="text-sm text-gray-700">{dropzoneLabel}</p>
            {maxFiles > 1 && (
              <p className="mt-1 text-xs text-gray-500">
                Up to {maxFiles} files
              </p>
            )}
          </div>
        )}
      </div>

      {files.length > 0 && !uploading && (
        <div className={styles.fileList}>
          <p className="font-medium text-xs text-gray-600 mb-1">Selected files:</p>
          <ul className="space-y-1">
            {files.map((file) => (
              <li key={file.name} className="text-xs text-gray-700">
                {file.name} ({Math.round(file.size / 1024)} KB)
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <p className={styles.error}>{error}</p>}

      {showPoweredBy && (
        <div className="mt-3 text-center">
          <a
            href={poweredByUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[9px] text-gray-500 hover:text-gray-700 transition"
          >
            Powered by <span className="font-medium">EasyRAG</span>
          </a>
        </div>
      )}
    </div>
  );
};