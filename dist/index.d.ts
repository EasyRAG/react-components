import React from 'react';

interface FileUploadProps {
    token: string;
    apiUrl?: string;
    datasetId: string;
    metadataBuilder?: (file: File, index: number) => Record<string, any>;
    filters?: Array<{
        key: string;
        match: {
            value: any;
        };
    }>;
    maxFiles?: number;
    maxFileSize?: number;
    accept?: Record<string, string[]>;
    chunkSize?: number;
    chunkOverlap?: number;
    onUploadStart?: (files: File[]) => void;
    onUploadComplete?: (result: any) => void;
    onUploadError?: (error: Error) => void;
    onUploadProgress?: (progress: number) => void;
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
    labels?: {
        dropzone?: string;
        dropzoneActive?: string;
        uploading?: string;
        selectFiles?: string;
    };
    showPoweredBy?: boolean;
    poweredByUrl?: string;
}
declare const FileUpload: React.FC<FileUploadProps>;

interface SearchResult {
    score: number;
    pageContent: string;
    metadata: Record<string, any>;
}
interface SearchBoxProps {
    token: string;
    apiUrl?: string;
    datasetId: string;
    filters?: Array<{
        key: string;
        match: {
            value: any;
        };
    }>;
    limit?: number;
    onSearch?: (query: string) => void;
    onResults?: (results: SearchResult[]) => void;
    onError?: (error: Error) => void;
    className?: string;
    theme?: 'default' | 'minimal' | 'custom';
    customStyles?: {
        container?: string;
        form?: string;
        input?: string;
        button?: string;
        resultsContainer?: string;
        resultCard?: string;
        error?: string;
        loading?: string;
    };
    labels?: {
        placeholder?: string;
        buttonSearch?: string;
        buttonSearching?: string;
        emptyState?: string;
        scoreLabel?: string;
        contentLabel?: string;
        metadataLabel?: string;
    };
    showScore?: boolean;
    showMetadata?: boolean;
    maxResults?: number;
    showPoweredBy?: boolean;
    poweredByUrl?: string;
    renderResult?: (result: SearchResult, index: number) => React.ReactNode;
}
declare const SearchBox: React.FC<SearchBoxProps>;

interface Message {
    id: number | string;
    role: 'user' | 'assistant';
    content: string;
}
interface ChatBoxProps {
    token: string;
    apiUrl?: string;
    datasetId: string;
    filters?: Array<{
        key: string;
        match: {
            value: any;
        };
    }>;
    stream?: boolean;
    onMessage?: (message: Message) => void;
    onError?: (error: Error) => void;
    onStreamStart?: () => void;
    onStreamEnd?: () => void;
    className?: string;
    theme?: 'default' | 'minimal' | 'custom';
    customStyles?: {
        container?: string;
        messagesContainer?: string;
        messageUser?: string;
        messageAssistant?: string;
        form?: string;
        input?: string;
        button?: string;
        error?: string;
        emptyState?: string;
    };
    labels?: {
        placeholder?: string;
        buttonSend?: string;
        buttonSending?: string;
        emptyState?: string;
    };
    maxHeight?: string;
    showTimestamp?: boolean;
    showPoweredBy?: boolean;
    poweredByUrl?: string;
    initialMessages?: Message[];
}
declare const ChatBox: React.FC<ChatBoxProps>;

interface FileMetadata {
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
interface FileViewerProps {
    token: string;
    apiUrl?: string;
    datasetId: string;
    filters?: Array<{
        key: string;
        match: {
            value: any;
        };
    }>;
    files?: FileMetadata[];
    onFileSelect?: (file: FileMetadata) => void;
    onFileDelete?: (fileId: string) => void;
    onFilesLoad?: (files: FileMetadata[]) => void;
    onError?: (error: Error) => void;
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
    labels?: {
        title?: string;
        emptyState?: string;
        selectFile?: string;
        openFile?: string;
        deleteFile?: string;
        confirmDelete?: string;
        transcriptionLabel?: string;
    };
    showSize?: boolean;
    showExtension?: boolean;
    showMetadata?: boolean;
    showTranscription?: boolean;
    showDeleteButton?: boolean;
    showOpenButton?: boolean;
    layout?: 'split' | 'list' | 'grid';
    showPoweredBy?: boolean;
    poweredByUrl?: string;
    autoLoad?: boolean;
}
declare const FileViewer: React.FC<FileViewerProps>;

export { ChatBox, type ChatBoxProps, type FileMetadata, FileUpload, type FileUploadProps, FileViewer, type FileViewerProps, type Message, SearchBox, type SearchBoxProps, type SearchResult };
