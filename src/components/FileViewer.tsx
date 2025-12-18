// src/components/FileViewer.tsx
import React, { useState, useEffect } from 'react';
import { themeBase, themeMinimalBase } from '../styles/theme';

export interface FileMetadata {
  fileId: string;
  originalName: string;
  extension?: string;
  size?: number;
  filePath?: string;
  created?: string;
  mimeType?: string;
  transcriptionText?: string;
  transcriptionSrt?: string;
  permanentUrl?: string;
  extraMeta?: Record<string, any>;
  [key: string]: any;
}

export interface FileViewerProps {
  // Authentication
  token: string;
  apiUrl?: string;
  
  // Dataset
  datasetId: string;
  
  // Filters (optional - for auto-loading filtered files)
  filters?: Array<{ key: string; match: { value: any } }>;
  
  // Files (can pass pre-loaded files or component will load them)
  files?: FileMetadata[];
  
  // Callbacks
  onFileSelect?: (file: FileMetadata) => void;
  onFileDelete?: (fileId: string) => void;
  onFilesLoad?: (files: FileMetadata[]) => void;
  onError?: (error: Error) => void;
  
  // Customization
  className?: string;
  theme?: 'default' | 'minimal' | 'custom';
  customStyles?: {
    container?: string;
    fileList?: string;
    fileItem?: string;
    fileItemActive?: string;
    detailsPanel?: string;
    button?: string;
    deleteButton?: string;
    error?: string;
    loading?: string;
  };
  
  // UI customization
  labels?: {
    title?: string;
    emptyState?: string;
    selectFile?: string;
    openFile?: string;
    deleteFile?: string;
    confirmDelete?: string;
    transcriptionLabel?: string;
  };
  
  // Display options
  showSize?: boolean;
  showExtension?: boolean;
  showMetadata?: boolean;
  showTranscription?: boolean;
  showDeleteButton?: boolean;
  showOpenButton?: boolean;
  
  // Layout
  layout?: 'split' | 'list' | 'grid';
  
  // Branding
  showPoweredBy?: boolean;
  poweredByUrl?: string;
  
  // Auto-load files
  autoLoad?: boolean;
}

const DEFAULT_API_URL = 'https://api.easyrag.com/v1';

export const FileViewer: React.FC<FileViewerProps> = ({
  token,
  apiUrl = DEFAULT_API_URL,
  datasetId,
  filters,
  files: propFiles,
  onFileSelect,
  onFileDelete,
  onFilesLoad,
  onError,
  className = '',
  theme = 'default',
  customStyles = {},
  labels = {},
  showSize = true,
  showExtension = true,
  showMetadata = false,
  showTranscription = true,
  showDeleteButton = true,
  showOpenButton = true,
  layout = 'split',
  showPoweredBy = true,
  poweredByUrl = 'https://easyrag.com',
  autoLoad = true,
}) => {
  const [files, setFiles] = useState<FileMetadata[]>(propFiles || []);
  const [selectedFile, setSelectedFile] = useState<FileMetadata | null>(null);
  const [fileDetails, setFileDetails] = useState<FileMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load files on mount if autoLoad is true and no files provided
  useEffect(() => {
    if (autoLoad && !propFiles && token && datasetId) {
      loadFiles();
    }
  }, [autoLoad, propFiles, token, datasetId]);

  // Update files if propFiles changes
  useEffect(() => {
    if (propFiles) {
      setFiles(propFiles);
    }
  }, [propFiles]);

  // Apply filters to files
  const filteredFiles = filters && filters.length > 0
    ? files.filter((file) => {
        return filters.every((filter) => {
          const value = file.extraMeta?.[filter.key] || file[filter.key];
          return value === filter.match.value;
        });
      })
    : files;

  const loadFiles = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(
        `${apiUrl}/files?datasetId=${encodeURIComponent(datasetId)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to load files: ${res.status}`);
      }

      const data = await res.json();
      const loadedFiles = data.files || data.data || [];
      
      setFiles(loadedFiles);

      if (onFilesLoad) {
        onFilesLoad(loadedFiles);
      }
    } catch (err: any) {
      console.error('Load files error', err);
      setError(err.message || 'Failed to load files');
      if (onError) {
        onError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (file: FileMetadata) => {
    setSelectedFile(file);
    setFileDetails(null);

    if (onFileSelect) {
      onFileSelect(file);
    }

    // Load full file details
    try {
      setDetailsLoading(true);
      setError(null);

      const res = await fetch(
        `${apiUrl}/files/${encodeURIComponent(file.fileId)}?datasetId=${encodeURIComponent(datasetId)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to load file details: ${res.status}`);
      }

      const data = await res.json();
      setFileDetails(data.file || data.data || null);
    } catch (err: any) {
      console.error('Load file details error', err);
      setError(err.message || 'Failed to load file details');
      if (onError) {
        onError(err);
      }
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleFileDelete = async () => {
    if (!selectedFile) return;

    const confirmText = labels.confirmDelete || 
      `Delete file "${selectedFile.originalName}"?`;
    
    if (!window.confirm(confirmText)) return;

    try {
      setDeleting(true);
      setError(null);

      const res = await fetch(
        `${apiUrl}/files/${encodeURIComponent(selectedFile.fileId)}?datasetId=${encodeURIComponent(datasetId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to delete file: ${res.status}`);
      }

      // Remove from local state
      setFiles((prev) => prev.filter((f) => f.fileId !== selectedFile.fileId));
      setSelectedFile(null);
      setFileDetails(null);

      if (onFileDelete) {
        onFileDelete(selectedFile.fileId);
      }
    } catch (err: any) {
      console.error('Delete file error', err);
      setError(err.message || 'Failed to delete file');
      if (onError) {
        onError(err);
      }
    } finally {
      setDeleting(false);
    }
  };

  // Theme styles
  const getThemeStyles = () => {
    if (theme === 'custom') {
      return {
        container: customStyles.container || '',
        fileList: customStyles.fileList || '',
        fileItem: customStyles.fileItem || '',
        fileItemActive: customStyles.fileItemActive || '',
        detailsPanel: customStyles.detailsPanel || '',
        button: customStyles.button || '',
        deleteButton: customStyles.deleteButton || '',
        error: customStyles.error || '',
        loading: customStyles.loading || '',
      };
    }

    if (theme === 'minimal') {
      return {
        container: themeMinimalBase.section,
        fileList: 'border border-gray-300 rounded divide-y divide-gray-200',
        fileItem: 'p-2 text-sm hover:bg-gray-50 cursor-pointer transition',
        fileItemActive: 'bg-blue-50 border-l-2 border-l-blue-500',
        detailsPanel: 'border border-gray-300 rounded p-3 text-sm',
        button: 'px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700',
        deleteButton: 'cursor-pointer px-3 py-1.5 text-sm border border-red-500 text-red-600 rounded hover:bg-red-50',
        error: themeMinimalBase.error,
        loading: 'text-sm text-gray-600 flex items-center gap-2',
      };
    }

    // Default theme
    return {
      container: themeBase.section,
      fileList: 'border border-tahuna-sands-300 bg-tahuna-sands-50 text-xs',
      fileItem: 'p-3 text-sm hover:bg-tahuna-sands-200 cursor-pointer transition',
      fileItemActive: 'bg-tahuna-sands-100 border border-tahuna-sands-300',
      detailsPanel: 'border-2 border-tahuna-sands-300 p-4 bg-tahuna-sands-50 text-sm',
      button: 'px-4 py-2 text-sm font-semibold bg-slate-900 text-white hover:bg-slate-700 transition',
      deleteButton: 'cursor-pointer px-4 py-2 text-sm font-medium border-2 border-red-500 text-red-600 hover:bg-red-50 transition',
      error: themeBase.error,
      loading: 'text-sm text-gray-600 flex items-center gap-2',
    };
  };

  const styles = getThemeStyles();

  const titleText = labels.title || 'Files';
  const emptyStateText = labels.emptyState || 'No files found';
  const selectFileText = labels.selectFile || 'Select a file to view details';
  const openFileText = labels.openFile || 'Open File';
  const deleteFileText = labels.deleteFile || 'Delete File';
  const transcriptionLabelText = labels.transcriptionLabel || 'Transcription';

  return (
    <div className={`easyrag-file-viewer ${styles.container} ${className}`}>
      {loading && (
        <div className={styles.loading}>
          <span className="inline-block w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
          <span>Loading files...</span>
        </div>
      )}

      {error && <p className={styles.error}>{error}</p>}

      {!loading && filteredFiles.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-8">{emptyStateText}</p>
      )}

      {!loading && filteredFiles.length > 0 && (
        <div className={layout === 'split' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}>
          {/* File List */}
          <div>
            <h3 className="text-sm font-semibold text-gray-800 mb-2">{titleText}</h3>
            <div className={styles.fileList}>
              {filteredFiles.map((file) => (
                <div
                  key={file.fileId}
                  onClick={() => handleFileSelect(file)}
                  className={`${styles.fileItem} ${
                    selectedFile?.fileId === file.fileId ? styles.fileItemActive : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 truncate">
                      <span className="font-medium">{file.originalName}</span>
                      {showExtension && file.extension && (
                        <span className="ml-2 text-xs text-gray-500 uppercase">
                          {file.extension.replace('.', '')}
                        </span>
                      )}
                      {file.extraMeta && Object.keys(file.extraMeta).length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {Object.entries(file.extraMeta).slice(0, 2).map(([key, value]) => (
                            <span
                              key={key}
                              className="text-xs bg-slate-200 text-gray-700 px-2 py-0.5 border border-slate-300"
                            >
                              {key}: {String(value)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {showSize && file.size && (
                      <span className="ml-2 text-xs text-gray-500 whitespace-nowrap">
                        {Math.round(file.size / 1024)} KB
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Details Panel (only in split layout) */}
          {layout === 'split' && (
            <div>
              <h3 className="text-sm font-semibold text-tahuna-sands-800 mb-2">Details</h3>
              <div className={styles.detailsPanel}>
                {!selectedFile && (
                  <p className="text-gray-500">{selectFileText}</p>
                )}

                {selectedFile && (
                  <>
                    <div className="mb-4">
                      <p className="font-semibold text-gray-900">
                        {selectedFile.originalName}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        ID: <code className="bg-slate-200 px-1 py-0.5 border border-slate-300">{selectedFile.fileId}</code>
                      </p>
                    </div>

                    {detailsLoading && (
                      <div className={styles.loading}>
                        <span className="inline-block w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                        <span>Loading details...</span>
                      </div>
                    )}

                    {fileDetails && (
                      <div className="space-y-3">
                        {/* Open Button */}
                        {showOpenButton && fileDetails.permanentUrl && (
                          <a
                            href={fileDetails.permanentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.button}
                          >
                            {openFileText}
                          </a>
                        )}

                        {/* Delete Button */}
                        {showDeleteButton && (
                          <button
                            type="button"
                            onClick={handleFileDelete}
                            disabled={deleting}
                            className={`${styles.deleteButton} ml-2 disabled:opacity-50`}
                          >
                            {deleting ? 'Deleting...' : deleteFileText}
                          </button>
                        )}

                        {/* Metadata */}
                        {showMetadata && fileDetails.extraMeta && Object.keys(fileDetails.extraMeta).length > 0 && (
                          <details className="mt-3">
                            <summary className="text-xs font-medium text-gray-700 cursor-pointer">
                              Metadata
                            </summary>
                            <pre className="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded overflow-x-auto">
                              {JSON.stringify(fileDetails.extraMeta, null, 2)}
                            </pre>
                          </details>
                        )}

                        {/* Transcription */}
                        {showTranscription && fileDetails.transcriptionText && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-gray-700 mb-1">
                              {transcriptionLabelText}
                            </p>
                            <div className="max-h-32 overflow-y-auto bg-gray-50 p-2 rounded text-xs text-gray-700 whitespace-pre-wrap">
                              {fileDetails.transcriptionText.slice(0, 800)}
                              {fileDetails.transcriptionText.length > 800 && '...'}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {showPoweredBy && (
        <div className="mt-4 text-center">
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