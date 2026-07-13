"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ChannelTable from "@/components/ChannelTable";
import { ChannelSummary } from "@/types/youtube";
import { fetchChannels, ingestChannel, searchYouTubeChannels } from "@/services/api";

export default function YoutubePage() {
  const router = useRouter();
  const [channels, setChannels] = useState<ChannelSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ingestion states
  const [searchId, setSearchId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchId(val);

    if (searchTimeout) clearTimeout(searchTimeout);

    if (val.trim().length > 2) {
      setSearchTimeout(
        setTimeout(async () => {
          try {
            const results = await searchYouTubeChannels(val);
            setSearchResults(results);
            setShowResults(true);
          } catch (err) {
            console.error(err);
          }
        }, 600)
      );
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleSelectResult = async (id: string) => {
    setShowResults(false);
    setSearchId("");
    setIsSearching(true);
    setError(null);
    try {
      await ingestChannel(id);
      loadChannels();
      router.push(`/channels/${id}`); // Redirect to dashboard
    } catch (err: any) {
      setError(err.message || "Error al analizar el canal.");
    } finally {
      setIsSearching(false);
    }
  };

  const loadChannels = async () => {
    setIsLoading(true);
    try {
      const data = await fetchChannels();
      setChannels(data);
    } catch (err: any) {
      setError(err.message || "Error al conectar con la base de datos.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadChannels();
  }, []);

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = searchId.trim();
    if (!id) return;
    
    // Si el usuario pega un ID directo
    if (id.startsWith("UC") && id.length === 24) {
      handleSelectResult(id);
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">
          Métricas de YouTube
        </h2>
        <p className="text-xs text-slate-500">Consolidado e ingestión analítica de canales de YouTube</p>
      </header>

      {/* Ingestion Box */}
      <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm max-w-xl space-y-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Ingresar nuevo canal de YouTube</h3>
          <p className="text-xs text-slate-400">Analiza un canal ingresando su ID único (ej: UCgVEoPZ0kxhCLeRjavcYb4w).</p>
        </div>
        
        <form onSubmit={handleIngest} className="relative flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Ej: @MrBeast, URL o nombre del canal..."
              value={searchId}
              onChange={handleSearchChange}
              onFocus={() => { if (searchResults.length > 0) setShowResults(true); }}
              onBlur={() => setTimeout(() => setShowResults(false), 200)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isSearching}
            />
            {showResults && searchResults.length > 0 && (
              <ul className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {searchResults.map((res) => (
                  <li 
                    key={res.channelId}
                    className="p-2 border-b border-slate-100 hover:bg-slate-50 cursor-pointer flex items-center gap-3 transition-colors"
                    onClick={() => handleSelectResult(res.channelId)}
                  >
                    {res.customImageUrl && (
                      <img src={res.customImageUrl} alt={res.name} className="w-8 h-8 rounded-full bg-slate-200 object-cover" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">{res.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{res.description || res.channelId}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {isSearching ? "Agregando..." : "Buscar"}
          </button>
        </form>
      </section>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-100 max-w-xl">
          {error}
        </div>
      )}

      {/* Connected Channels List */}
      <ChannelTable
        channels={channels}
        isLoading={isLoading}
        onRefresh={loadChannels}
      />
    </div>
  );
}
