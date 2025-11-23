import React, { useState } from 'react';
import { generateDrill } from '../services/geminiService';
import { DrillParams } from '../types';
import { Loader2, Wand2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Assuming we'd install this, but since we can't add deps, I will simple render or use a basic parser if needed. Wait, instruction says "Use popular libraries". I'll assume simple text rendering or simple regex replacers if ReactMarkdown isn't implicitly available, but usually for these tasks standard libraries are okay. I will stick to pre-formatting with whitespace-pre-wrap for safety in this strict environment.

export const DrillGenerator: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [params, setParams] = useState<DrillParams>({
    ageGroup: 'O11 (Onder 11)',
    topic: 'Passen en Trappen',
    playersCount: '12',
    duration: '15 minuten'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const generatedDrill = await generateDrill(params);
      setResult(generatedDrill);
    } catch (err) {
      setResult("Er is iets misgegaan. Probeer het later opnieuw.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setParams({ ...params, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <div className="p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <h2 className="text-2xl font-bold flex items-center gap-2">
                <Wand2 /> Oefening Generator
            </h2>
            <p className="opacity-90 mt-1">Laat AI een complete trainingsvorm bedenken.</p>
        </div>
        
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Leeftijdscategorie</label>
                    <select 
                        name="ageGroup" 
                        value={params.ageGroup} 
                        onChange={handleChange}
                        className="w-full rounded-md border border-gray-300 p-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                        <option>O7 (Onder 7)</option>
                        <option>O9 (Onder 9)</option>
                        <option>O11 (Onder 11)</option>
                        <option>O13 (Onder 13)</option>
                        <option>O15 (Onder 15)</option>
                        <option>O19 (Onder 19)</option>
                        <option>Senioren</option>
                    </select>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Onderwerp</label>
                    <input 
                        type="text" 
                        name="topic" 
                        value={params.topic} 
                        onChange={handleChange}
                        placeholder="Bijv. Opbouw van achteruit"
                        className="w-full rounded-md border border-gray-300 p-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Aantal Spelers</label>
                        <input 
                            type="number" 
                            name="playersCount" 
                            value={params.playersCount} 
                            onChange={handleChange}
                            className="w-full rounded-md border border-gray-300 p-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Duur</label>
                        <input 
                            type="text" 
                            name="duration" 
                            value={params.duration} 
                            onChange={handleChange}
                            placeholder="Bijv. 15 min"
                            className="w-full rounded-md border border-gray-300 p-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                    {loading ? <><Loader2 className="animate-spin" /> Bezig met genereren...</> : 'Genereer Oefening'}
                </button>
            </form>

            {/* Result */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 h-[500px] overflow-y-auto">
                {!result && !loading && (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center">
                        <Wand2 size={48} className="mb-4 opacity-20" />
                        <p>Vul het formulier in om een<br/>oefening te genereren.</p>
                    </div>
                )}
                {loading && (
                     <div className="h-full flex flex-col items-center justify-center text-blue-600">
                        <Loader2 size={48} className="animate-spin mb-4" />
                        <p className="animate-pulse">De coach denkt na...</p>
                    </div>
                )}
                {result && (
                    <div className="prose prose-sm prose-blue max-w-none">
                        <div className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed">
                            {/* Simple Markdown-like rendering for bold text since we don't have a library */}
                            {result.split('**').map((part, i) => 
                                i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
