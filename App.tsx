import React, { useState, useEffect } from 'react';
import { Season } from './types';
import { PixelUploader } from './PixelUploader';
import { PixelButton } from './PixelButton';
import { generateVirtualTryOn } from './geminiService';

const App: React.FC = () => {
  const [season, setSeason] = useState<Season>(Season.Autumn);
  const [personImg, setPersonImg] = useState<string | null>(null);
  const [clothImg, setClothImg] = useState<string | null>(null);
  const [resultImg, setResultImg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [showDeployGuide, setShowDeployGuide] = useState(false);

  // Set initial seasonal pattern class on body
  useEffect(() => {
    document.body.className = `h-screen w-screen overflow-hidden scanlines pattern-${season}`;
  }, [season]);

  // Fetch Weather
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
            );
            const data = await response.json();
            if (data.current_weather) {
              setTemperature(data.current_weather.temperature);
            }
          } catch (e) {
            console.error("Weather fetch failed", e);
          }
        },
        (err) => {
          console.log("Geolocation permission denied or unavailable", err);
        }
      );
    }
  }, []);

  const handlePersonUpload = (_: File, base64: string) => {
    setPersonImg(base64);
    setError(null);
  };

  const handleClothUpload = (_: File, base64: string) => {
    setClothImg(base64);
    setError(null);
  };

  const handleTryOn = async () => {
    if (!personImg || !clothImg) {
      setError("Please upload both images!");
      return;
    }

    setLoading(true);
    setError(null);
    setResultImg(null);

    try {
      const generatedImage = await generateVirtualTryOn(personImg, clothImg);
      setResultImg(generatedImage);
    } catch (err: any) {
      setError(err.message || "Failed to generate try-on. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (resultImg) {
      const link = document.createElement('a');
      link.href = resultImg;
      link.download = `pixel-style-tryon-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const toggleSeason = () => {
    const seasons = Object.values(Season);
    const currentIndex = seasons.indexOf(season);
    const nextIndex = (currentIndex + 1) % seasons.length;
    setSeason(seasons[nextIndex]);
  };

  const resetAll = () => {
    setPersonImg(null);
    setClothImg(null);
    setResultImg(null);
    setError(null);
  };

  // Check if running on localhost
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  // Generate QR Code URL based on current page URL
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(window.location.href)}`;

  return (
    <div className="h-[100dvh] w-full flex flex-col relative overflow-hidden p-2 md:p-4">
      
      {/* 1. Header (Compact) */}
      <header className="flex justify-between items-center shrink-0 z-30 mb-2 md:mb-0 md:absolute md:top-6 md:left-6 md:right-6 pointer-events-none">
        <div className="pixel-card px-3 py-1 md:px-4 md:py-2 pointer-events-auto bg-[#FFE6A7]">
          <h1 className="text-xl md:text-3xl font-bold text-[#432818] flex items-center gap-2">
            <span>👾</span> <span className="hidden md:inline">PixelStyle</span>
          </h1>
        </div>
        
        <div className="pixel-card px-2 py-1 md:px-4 md:py-2 pointer-events-auto flex items-center gap-2 md:gap-3 bg-[#FFE6A7]">
           {/* Weather Display */}
           <div className="flex flex-col items-end border-r-4 border-[#432818]/10 pr-2 md:pr-4">
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-[#432818]/60">TEMP</span>
              <span className="text-sm md:text-xl font-bold uppercase text-[#432818] min-w-[3ch] text-right">
                {temperature !== null ? `${Math.round(temperature)}°` : '--'}
              </span>
           </div>
           
           <PixelButton onClick={toggleSeason} className="text-sm md:text-lg py-1 px-2 md:px-3" title="Change Theme">
             🌐
           </PixelButton>

           <PixelButton onClick={() => { setShowQR(true); setShowDeployGuide(false); }} className="text-sm md:text-lg py-1 px-2 md:px-3" title="Share App">
             📱
           </PixelButton>
        </div>
      </header>

      {/* 2. Main Stage (Flexible Height) */}
      <main className="flex-1 min-h-0 flex flex-col items-center justify-center relative z-10">
        
        {/* Result Card */}
        {/* On mobile: Flex-1 to fill available vertical space up to the buttons */}
        <div className="pixel-card p-2 bg-white flex items-center justify-center relative w-full max-w-[340px] md:max-w-[450px] aspect-[3/4] max-h-[50vh] md:max-h-[60vh]">
            <div className="absolute -top-3 -right-3 z-20">
               {loading && <span className="custom-loader bg-[#FFE6A7]"></span>}
            </div>

            {/* Error Overlay */}
            {error && (
              <div className="absolute inset-0 z-30 bg-black/80 flex flex-col items-center justify-center p-4 text-center">
                <p className="text-[#FF9B85] text-lg mb-2 font-bold">ERROR</p>
                <p className="text-white text-sm mb-4">{error}</p>
                <PixelButton onClick={() => setError(null)} variant="danger" className="text-xs">DISMISS</PixelButton>
              </div>
            )}

            {/* Empty State */}
            {!resultImg && !loading && (
               <div className="text-[#432818]/40 text-center p-4">
                 <div className="text-4xl md:text-6xl mb-2 opacity-50">✨</div>
                 <p className="text-lg md:text-xl font-bold">MAGIC MIRROR</p>
                 <p className="text-xs md:text-sm mt-1">Ready to transform</p>
               </div>
            )}

            {/* Loading State */}
            {loading && (
               <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 z-10">
                 <p className="animate-pulse text-lg text-[#432818] font-bold mb-2">PIXELATING...</p>
                 <p className="text-xs text-[#432818]/60">Generating look</p>
               </div>
            )}

            {/* Result Image */}
            {resultImg && (
              <img src={resultImg} alt="Try-on Result" className="w-full h-full object-contain bg-gray-50" />
            )}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2 z-20 shrink-0 h-10 md:h-12">
           {!resultImg ? (
             <PixelButton 
               onClick={handleTryOn} 
               disabled={!personImg || !clothImg || loading}
               className="text-lg md:text-xl px-6 md:px-8 shadow-lg whitespace-nowrap"
               variant="secondary"
             >
               {loading ? 'BUSY...' : '✨ TRY ON ✨'}
             </PixelButton>
           ) : (
             <>
               <PixelButton onClick={handleTryOn} className="shadow-lg" variant="secondary">RETRY</PixelButton>
               <PixelButton onClick={handleDownload} className="shadow-lg">SAVE</PixelButton>
               <PixelButton onClick={resetAll} variant="danger">RESET</PixelButton>
             </>
           )}
        </div>

      </main>

      {/* 3. Upload Controls (Footer) */}
      {/* Mobile: Grid side-by-side at bottom. Desktop: Fixed to corners via classes */}
      <div className="shrink-0 grid grid-cols-2 gap-2 mt-2 md:block">
        
        <PixelUploader 
          label="MODEL" 
          image={personImg} 
          onImageSelect={handlePersonUpload} 
          className="md:fixed md:bottom-8 md:left-8 z-20"
        />
        
        <PixelUploader 
          label="CLOTH" 
          image={clothImg} 
          onImageSelect={handleClothUpload} 
          className="md:fixed md:bottom-8 md:right-8 z-20"
        />

      </div>

      {/* Desktop Footer Info */}
      <div className="hidden md:block fixed bottom-2 w-full text-center text-[#432818]/40 text-xs font-bold pointer-events-none z-0">
        POWERED BY GEMINI 2.5 FLASH • PIXEL STYLE ENGINE
      </div>

      {/* QR Code / Deploy Modal */}
      {showQR && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowQR(false)}
        >
          <div 
            className="pixel-card bg-[#FFE6A7] p-6 flex flex-col items-center gap-4 w-full max-w-sm shadow-2xl scale-100 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto" 
            onClick={e => e.stopPropagation()}
          >
            {/* --- DEPLOYMENT GUIDE VIEW --- */}
            {showDeployGuide ? (
              <>
                 <div className="text-xl font-bold text-[#432818] border-b-4 border-[#432818]/20 pb-2 w-full text-center">
                  PUBLISH TO INTERNET
                 </div>
                 <div className="flex flex-col gap-3 w-full text-left">
                    
                    <div className="bg-white p-2 border-2 border-[#432818] text-sm text-[#432818]">
                      <span className="font-bold bg-[#432818] text-[#FFE6A7] px-1 mr-1">STEP 1</span>
                      <strong>Export Code</strong>
                      <p className="text-xs mt-1 opacity-70">Download files to your computer.</p>
                    </div>

                    <div className="bg-white p-2 border-2 border-[#432818] text-sm text-[#432818]">
                      <span className="font-bold bg-[#432818] text-[#FFE6A7] px-1 mr-1">STEP 2</span>
                      <strong>Push to GitHub</strong>
                      <p className="text-xs mt-1 opacity-70">Create repo &amp; upload code.</p>
                    </div>

                    <div className="bg-white p-2 border-2 border-[#432818] text-sm text-[#432818]">
                      <span className="font-bold bg-[#432818] text-[#FFE6A7] px-1 mr-1">STEP 3</span>
                      <strong>Deploy &amp; Configure</strong>
                      <ul className="text-xs mt-1 list-disc list-inside opacity-70 mb-2">
                        <li>Go to Vercel.com &rarr; "Add New Project"</li>
                        <li>Import your GitHub Repo</li>
                      </ul>

                      <div className="bg-yellow-50 border border-[#432818]/20 p-2 rounded shadow-inner">
                        <p className="text-xs font-bold mb-1 text-red-600">⚠️ BEFORE YOU CLICK DEPLOY:</p>
                        
                        <div className="mb-2 text-[10px] bg-white p-1 border border-[#432818]/10 text-center">
                           Don't have a key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-blue-600 underline font-bold">Get it from Google AI Studio</a>
                        </div>

                        <p className="text-[10px] opacity-80 mb-2">Find the "Environment Variables" section and add your key:</p>
                        
                        <div className="flex gap-1 mb-1">
                            <div className="flex-1">
                                <label className="text-[9px] font-bold text-gray-500 uppercase block">Key Name</label>
                                <div className="bg-white border border-gray-300 px-1 py-1 text-xs font-mono text-black">API_KEY</div>
                            </div>
                            <div className="flex-[2]">
                                <label className="text-[9px] font-bold text-gray-500 uppercase block">Value</label>
                                <div className="bg-white border border-gray-300 px-1 py-1 text-xs font-mono text-gray-400">AIzaSy... (Paste Here)</div>
                            </div>
                        </div>
                        <div className="text-[9px] text-center bg-[#432818] text-[#FFE6A7] font-bold rounded py-1 cursor-default">Click "Add" Button</div>
                      </div>
                    </div>

                 </div>
                 <PixelButton onClick={() => setShowDeployGuide(false)} className="w-full mt-2" variant="secondary">
                   BACK TO QR
                 </PixelButton>
              </>
            ) : (
              /* --- QR CODE VIEW --- */
              <>
                <div className="text-xl font-bold text-[#432818] border-b-4 border-[#432818]/20 pb-2 w-full text-center">
                  SHARE PIXEL STYLE
                </div>
                
                <div className="bg-white p-3 border-4 border-[#432818] shadow-inner relative">
                  <img 
                    src={qrCodeUrl} 
                    alt="Scan to open app" 
                    className={`w-48 h-48 md:w-56 md:h-56 image-pixelated ${isLocalhost ? 'opacity-20' : ''}`}
                    style={{ imageRendering: 'pixelated' }}
                  />
                  {isLocalhost && (
                    <div className="absolute inset-0 flex items-center justify-center p-2 text-center">
                      <div className="text-red-600 font-bold bg-white/90 p-2 border-2 border-red-500 text-sm">
                        ⚠️ LOCALHOST DETECTED
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-center w-full">
                  {isLocalhost ? (
                    <div className="flex flex-col gap-2 w-full">
                      <div className="bg-[#FF9B85] p-2 text-[#432818] text-xs font-bold border-2 border-[#432818]">
                        <p>This app is running on your private computer.</p>
                      </div>
                      <PixelButton onClick={() => setShowDeployGuide(true)} className="w-full text-sm animate-pulse">
                        🌍 PUBLISH GUIDE
                      </PixelButton>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-[#432818]">SCAN TO TRY ON MOBILE</p>
                      <p className="text-xs text-[#432818]/60 mt-1 break-all px-2">Ensure phone is on same Wi-Fi</p>
                    </>
                  )}
                </div>

                <PixelButton onClick={() => setShowQR(false)} className="w-full mt-2">
                  CLOSE
                </PixelButton>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default App;