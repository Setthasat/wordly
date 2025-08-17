"use client";

import { useState } from "react";
import { Search, Volume2, BookOpen } from "lucide-react";

export default function Home() {
  const [word, setWord] = useState("");
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [partOfSpeech, setPartOfSpeech] = useState("all");
  const [loading, setLoading] = useState(false);

  // Using fetch instead of axios since axios isn't available in this environment
  // But structured like axios usage
  const fetchDefinition = async () => {
    if (!word.trim()) return;
    setError("");
    setData(null);
    setLoading(true);

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word.trim()}`
      );
      
      if (!response.ok) {
        throw new Error("Word not found");
      }
      
      const result = await response.json();
      setData(result[0]);
      setPartOfSpeech("all"); // Reset filter when new word is searched
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      fetchDefinition();
    }
  };

  const playPronunciation = (audioUrl?: string) => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  // Get unique parts of speech (this fixes the duplicate "verb" issue)
  const getUniqueParts = (meanings: any[]) => {
    const parts = meanings?.map((m: any) => m.partOfSpeech) || [];
    return [...new Set(parts)]; // Remove duplicates
  };

  const filteredMeanings =
    partOfSpeech === "all"
      ? data?.meanings
      : data?.meanings.filter((m: any) => m.partOfSpeech === partOfSpeech);

  const uniqueParts = data ? getUniqueParts(data.meanings) : [];
  const audioUrl = data?.phonetics?.find((p: any) => p.audio)?.audio;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-16">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-sm mb-6">
            <BookOpen className="w-7 h-7 text-slate-600" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-light text-slate-800 mb-3">
            Dictionary
          </h1>
          <p className="text-slate-500 text-lg">
            Simple word lookup
          </p>
        </div>

        {/* Search */}
        <div className="mb-12">
          <div className="relative max-w-lg mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-800" />
              <input
                type="text"
                placeholder="Enter a word..."
                value={word}
                onChange={(e) => setWord(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-12 pr-4 py-4 text-lg bg-white border text-slate-800 border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 shadow-sm"
              />
            </div>
            <button
              onClick={fetchDefinition}
              disabled={loading}
              className="w-full mt-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-400 text-white font-medium rounded-xl transition-colors duration-200"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="max-w-lg mx-auto mb-8">
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
              <p className="text-red-600 text-center">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {data && (
          <div className="space-y-8">
            
            {/* Word Header Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <div className="text-center">
                <h2 className="text-4xl sm:text-5xl font-light text-slate-800 mb-4">
                  {data.word}
                </h2>
                
                <div className="flex items-center justify-center gap-4 flex-wrap">
                  {data.phonetic && (
                    <span className="text-slate-500 text-xl font-mono bg-slate-50 px-4 py-2 rounded-lg">
                      {data.phonetic}
                    </span>
                  )}
                  {audioUrl && (
                    <button
                      onClick={() => playPronunciation(audioUrl)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors duration-200 border border-blue-200"
                    >
                      <Volume2 className="w-4 h-4" />
                      Listen
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Part of Speech Filter Card */}
            {uniqueParts.length > 1 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-sm font-medium text-slate-600 mb-4 text-center">
                  Filter by part of speech
                </h3>
                <div className="flex justify-center">
                  <div className="flex flex-wrap gap-2 p-1 bg-slate-50 rounded-xl">
                    <button
                      onClick={() => setPartOfSpeech("all")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                        partOfSpeech === "all"
                          ? "bg-white text-slate-800 shadow-sm"
                          : "text-slate-600 hover:text-slate-800"
                      }`}
                    >
                      All
                    </button>
                    {uniqueParts.map((part, i) => (
                      <button
                        key={i}
                        onClick={() => setPartOfSpeech(part)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors duration-200 ${
                          partOfSpeech === part
                            ? "bg-white text-slate-800 shadow-sm"
                            : "text-slate-600 hover:text-slate-800"
                        }`}
                      >
                        {part}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Definitions Cards */}
            <div className="space-y-6">
              {filteredMeanings?.map((meaning: any, i: number) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                  
                  {/* Part of Speech Header */}
                  <div className="mb-6">
                    <h3 className="text-xl font-medium text-slate-700 capitalize mb-2">
                      {meaning.partOfSpeech}
                    </h3>
                    <div className="w-16 h-px bg-slate-300"></div>
                  </div>

                  {/* Definitions */}
                  <div className="space-y-6">
                    {meaning.definitions.map((def: any, j: number) => (
                      <div key={j} className="space-y-4">
                        
                        {/* Definition */}
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-lg text-slate-800 leading-relaxed">
                            {def.definition}
                          </p>
                        </div>
                        
                        {/* Example */}
                        {def.example && (
                          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                            <p className="text-sm text-blue-600 font-medium mb-2">Example:</p>
                            <p className="text-blue-800 italic">
                              "{def.example}"
                            </p>
                          </div>
                        )}
                        
                        {/* Synonyms */}
                        {def.synonyms?.length > 0 && (
                          <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                            <p className="text-sm text-green-600 font-medium mb-3">Similar words:</p>
                            <div className="flex flex-wrap gap-2">
                              {def.synonyms.slice(0, 6).map((synonym: string, k: number) => (
                                <button
                                  key={k}
                                  onClick={() => {
                                    setWord(synonym);
                                    fetchDefinition();
                                  }}
                                  className="px-3 py-2 bg-white hover:bg-green-100 text-green-700 text-sm rounded-lg transition-colors duration-200 border border-green-200 shadow-sm"
                                >
                                  {synonym}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Separator between definitions */}
                        {j < meaning.definitions.length - 1 && (
                          <div className="pt-2">
                            <div className="w-full h-px bg-slate-200"></div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}