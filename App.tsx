
import React, { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import { generateLitigationChart } from './services/geminiService';
import { STARTER_IMAGE_BASE64 } from './constants/starterImage';

const STORAGE_KEY = 'legal_vis_starter_image';

const App: React.FC = () => {
  const [hasApiKey, setHasApiKey] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for runtime reference image
  const [runtimeReference, setRuntimeReference] = useState<string | null>(null);
  const [base64Snippet, setBase64Snippet] = useState<string | null>(null);

  // Check for API key and stored image on mount
  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      } else {
        // Fallback for dev environments without the shim, assume env var is set
        setHasApiKey(true); 
      }
    };
    checkKey();

    // Check local storage for previously uploaded image
    const storedImage = localStorage.getItem(STORAGE_KEY);
    if (storedImage) {
        setRuntimeReference(storedImage);
        const rawBase64 = storedImage.split(',')[1];
        setBase64Snippet(rawBase64);
    }
  }, []);

  const handleApiKeySelect = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      setHasApiKey(hasKey);
    }
  };

  const hasReference = !!(STARTER_IMAGE_BASE64 || runtimeReference);

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setRuntimeReference(result);
        
        // Save to local storage for "permanence" across reloads
        try {
            localStorage.setItem(STORAGE_KEY, result);
        } catch (e) {
            console.warn("Could not save image to local storage (quota exceeded?)");
        }

        // Remove the data URL prefix to get just the base64 data for the config file view
        const rawBase64 = result.split(',')[1];
        setBase64Snippet(rawBase64);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearStoredImage = () => {
    setRuntimeReference(null);
    setBase64Snippet(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleGenerate = async (text: string) => {
    setLoading(true);
    setError(null);
    setImageUrl(null);
    try {
      // Pass the runtime reference if the constant is missing
      const referenceToUse = STARTER_IMAGE_BASE64 || runtimeReference;
      
      let rawBase64 = STARTER_IMAGE_BASE64;
      if (!rawBase64 && runtimeReference) {
        rawBase64 = runtimeReference.split(',')[1];
      }

      const resultUrl = await generateLitigationChart(text, rawBase64);
      setImageUrl(resultUrl);
    } catch (err: any) {
      setError(err.message || "Failed to generate chart image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!hasApiKey) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 font-sans text-center">
        <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 shadow-2xl max-w-md w-full">
            <div className="mb-6 bg-blue-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-blue-400">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Access Required</h1>
            <p className="text-slate-400 mb-6">
                To use the <b>Gemini 3 Pro Image</b> model for high-fidelity charts, you must connect a paid API key.
            </p>
            <button 
                onClick={handleApiKeySelect}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/20"
            >
                Connect Paid API Key
            </button>
            <p className="mt-4 text-xs text-slate-500">
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-slate-300">
                    View billing documentation
                </a>
            </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-3">
            LegalVis AI
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Generates photorealistic evidence charts using <b>Gemini 3 Pro</b>.
          </p>
        </header>

        <div className="grid gap-8">
          
          {/* REFERENCE IMAGE SETUP (Only if missing from constants) */}
          {!STARTER_IMAGE_BASE64 && (
            <section className="bg-slate-900 border border-slate-700 p-6 rounded-xl shadow-lg">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="flex-1 w-full">
                  <h3 className="text-amber-400 font-semibold text-lg mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    Starter Image (Saved)
                  </h3>
                  
                  {!runtimeReference ? (
                    <div>
                        <p className="text-slate-400 text-sm mb-4">
                            Upload <b>image_7.png</b> once. The app will remember it.
                        </p>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer hover:bg-slate-800 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <svg className="w-8 h-8 mb-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                            <p className="text-sm text-slate-400">Click to upload <b>image_7.png</b></p>
                        </div>
                        <input type="file" className="hidden" accept="image/*" onChange={handleReferenceUpload} />
                        </label>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-slate-800 p-4 rounded-lg border border-slate-600">
                        <div className="flex items-center gap-4">
                            <img src={runtimeReference} alt="Reference" className="w-16 h-16 object-cover rounded bg-black" />
                            <div>
                                <p className="text-green-400 text-sm font-medium">Starter Image Saved</p>
                                <p className="text-slate-500 text-xs">Ready for generation.</p>
                            </div>
                        </div>
                        <button onClick={clearStoredImage} className="text-red-400 hover:text-red-300 text-xs font-medium px-3 py-1 border border-red-900/50 rounded hover:bg-red-900/20 transition-colors">
                            Remove
                        </button>
                    </div>
                  )}
                </div>

                {/* Helper to save permanently */}
                {base64Snippet && (
                    <div className="flex-1 w-full bg-slate-950 p-4 rounded-lg border border-slate-800">
                        <h4 className="text-slate-300 text-sm font-semibold mb-2">Want to hardcode it?</h4>
                        <p className="text-xs text-slate-500 mb-2">Copy this into <code>constants/starterImage.ts</code>:</p>
                        <textarea 
                            readOnly 
                            className="w-full h-24 bg-black text-[10px] text-green-500 font-mono p-2 rounded border border-slate-800 resize-none focus:outline-none"
                            value={base64Snippet}
                            onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                        />
                    </div>
                )}
              </div>
            </section>
          )}

          {/* Input Section */}
          <section className={!hasReference ? "opacity-50 pointer-events-none filter blur-[1px] transition-all" : "transition-all"}>
            <InputForm onSubmit={handleGenerate} isLoading={loading} />
          </section>

          {/* Error Message */}
          {error && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-lg text-sm text-center">
              {error}
            </div>
          )}

          {/* Result Section - IMAGE ONLY */}
          {imageUrl && (
             <section className="flex flex-col items-center animate-fade-in space-y-4">
                <div className="w-full relative rounded-lg overflow-hidden shadow-2xl border border-slate-700 bg-black">
                    <img 
                        src={imageUrl} 
                        alt="Generated Litigation Chart" 
                        className="w-full h-auto object-contain"
                    />
                </div>
                <a 
                    href={imageUrl} 
                    download="litigation-chart.png"
                    className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-medium text-sm transition-colors border border-slate-600"
                >
                    Download Image
                </a>
             </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
