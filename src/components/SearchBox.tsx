// src/components/SearchBox.tsx
import React, { useState, FormEvent } from 'react';
import { themeBase, themeMinimalBase } from '../styles/theme';
export interface SearchResult {
  score: number;
  pageContent: string;
  metadata: Record<string, any>;
}

export interface SearchBoxProps {
  // Authentication
  token: string;
  apiUrl?: string;
  
  // Dataset
  datasetId: string;
  
  // Filters
  filters?: Array<{ key: string; match: { value: any } }>;
  
  // Search options
  limit?: number;
  
  // Callbacks
  onSearch?: (query: string) => void;
  onResults?: (results: SearchResult[]) => void;
  onError?: (error: Error) => void;
  
  // Customization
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
  
  // UI customization
  labels?: {
    placeholder?: string;
    buttonSearch?: string;
    buttonSearching?: string;
    emptyState?: string;
    scoreLabel?: string;
    contentLabel?: string;
    metadataLabel?: string;
  };
  
  // Display options
  showScore?: boolean;
  showMetadata?: boolean;
  maxResults?: number;
  
  // Branding
  showPoweredBy?: boolean;
  poweredByUrl?: string;
  
  // Custom result renderer
  renderResult?: (result: SearchResult, index: number) => React.ReactNode;
}

const DEFAULT_API_URL = 'https://api.easyrag.com/v1';

export const SearchBox: React.FC<SearchBoxProps> = ({
  token,
  apiUrl = DEFAULT_API_URL,
  datasetId,
  filters = [],
  limit = 5,
  onSearch,
  onResults,
  onError,
  className = '',
  theme = 'default',
  customStyles = {},
  labels = {},
  showScore = true,
  showMetadata = false,
  maxResults = 10,
  showPoweredBy = true,
  poweredByUrl = 'https://easyrag.com',
  renderResult,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim() || !token) return;

    const trimmedQuery = query.trim();

    setSearching(true);
    setError(null);

    if (onSearch) {
      onSearch(trimmedQuery);
    }

    try {
      const res = await fetch(`${apiUrl}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          datasetId,
          question: trimmedQuery,
          filters,
          limit,
        }),
      });

      if (!res.ok) {
        throw new Error(`Search failed: ${res.status}`);
      }

      const data = await res.json();
      const searchResults = data.data || [];
      
      setResults(searchResults.slice(0, maxResults));

      if (onResults) {
        onResults(searchResults);
      }
    } catch (err: any) {
      console.error('Search error', err);
      setResults([]);
      setError(err.message || 'Search failed');
      if (onError) {
        onError(err);
      }
    } finally {
      setSearching(false);
    }
  };

  // Theme styles
  const getThemeStyles = () => {
    if (theme === 'custom') {
      return {
        container: customStyles.container || '',
        form: customStyles.form || '',
        input: customStyles.input || '',
        button: customStyles.button || '',
        resultsContainer: customStyles.resultsContainer || '',
        resultCard: customStyles.resultCard || '',
        error: customStyles.error || '',
        loading: customStyles.loading || '',
      };
    }

    if (theme === "minimal") {
      return {
        container: themeMinimalBase.section,
        form: "mt-3 flex gap-2",
        input:
          "flex-1 border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-slate-400 rounded",
        button:
          "cursor-pointer bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 rounded",
        resultsContainer: "mt-3 flex flex-col gap-3 max-h-96 overflow-y-auto",
        resultCard: "p-3 bg-white border border-slate-200 rounded",
        error: themeMinimalBase.error,
        loading: "mt-2 text-xs text-slate-500 flex items-center gap-2",
      };
    }

    return {
      container: themeBase.section,
      form: "mt-4 flex gap-2",
      input:
        "flex-1 border border-tahuna-sands-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-tahuna-sands-900",
      button:
        "cursor-pointer bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60",
      resultsContainer:
        "mt-4 flex flex-col gap-3 max-h-96 overflow-y-auto",
      resultCard:
        "p-4 bg-white border border-tahuna-sands-300",
      error: themeBase.error,
      loading: "mt-2 text-xs text-slate-500 flex items-center gap-2",
    };

  };

  const styles = getThemeStyles();

  const placeholderText = labels.placeholder || 'Search your documents...';
  const buttonSearchText = labels.buttonSearch || 'Search';
  const buttonSearchingText = labels.buttonSearching || 'Searching...';
  const emptyStateText = labels.emptyState || 'No results found. Try a different query.';

  return (
    <div className={`easyrag-search-box ${styles.container} ${className}`}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          type="text"
          className={styles.input}
          placeholder={placeholderText}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={!token || searching}
        />
        <button
          type="submit"
          disabled={!token || searching || !query.trim()}
          className={styles.button}
        >
          {searching ? buttonSearchingText : buttonSearchText}
        </button>
      </form>

      {error && <p className={styles.error}>{error}</p>}

      {searching && (
        <div className={styles.loading}>
          <span className="inline-block w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
          <span>Searching...</span>
        </div>
      )}

      {!searching && results.length > 0 && (
        <div className={styles.resultsContainer}>
          {results.map((result, index) => (
            <div key={index}>
              {renderResult ? (
                renderResult(result, index)
              ) : (
                <div className={styles.resultCard}>
                  {showScore && (
                    <div className="text-xs text-gray-500 mb-2">
                      Score: {result.score.toFixed(4)}
                    </div>
                  )}
                  <p className="text-sm text-gray-800">{result.pageContent}</p>
                  {showMetadata && Object.keys(result.metadata).length > 0 && (
                    <details className="mt-2">
                      <summary className="text-xs text-gray-600 cursor-pointer">
                        Metadata
                      </summary>
                      <pre className="mt-1 text-xs text-gray-600 bg-gray-50 p-2 rounded overflow-x-auto">
                        {JSON.stringify(result.metadata, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!searching && query && results.length === 0 && !error && (
        <p className="mt-3 text-sm text-gray-500 text-center">{emptyStateText}</p>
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