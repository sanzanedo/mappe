import React, { useState, useEffect } from 'react';
import { GameState, GameStage, Message } from './types';
import { MONUMENTS } from './constants';
import { MapBoard } from './components/MapBoard';
import { ChatArea } from './components/ChatArea';
import { streamTouristResponse, generateSpeech } from './services/geminiService';
import { base64ToArrayBuffer, decodeAudioData, playAudioBuffer } from './utils/audioUtils';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    currentStageIndex: 0,
    stage: GameStage.INTRO,
    score: 0,
    isAudioPlaying: false
  });

  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Initial Welcome
  useEffect(() => {
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartGame = () => {
    setGameState(prev => ({ ...prev, stage: GameStage.MAP_VIEW }));
  };

  const handlePinClick = (index: number) => {
    // Only allow clicking the current active stage or previous ones for review
    if (index === gameState.currentStageIndex) {
      setGameState(prev => ({ ...prev, stage: GameStage.INTERACTION }));
      // Reset chat for this monument if empty
      if (chatHistory.length === 0) {
        setChatHistory([{
          role: 'model',
          text: `Wow! So this is the ${MONUMENTS[index].name}? Can you tell me what it is?`
        }]);
      }
    }
  };

  const handleUserMessage = async (text: string) => {
    const currentMonument = MONUMENTS[gameState.currentStageIndex];
    
    // 1. Add User Message
    const newHistory: Message[] = [...chatHistory, { role: 'user', text }];
    setChatHistory(newHistory);
    
    // 2. Prepare placeholder for AI response
    setIsProcessing(true);
    setChatHistory(prev => [...prev, { role: 'model', text: '' }]);

    try {
      // 3. Stream AI Response
      // We pass the history WITHOUT the empty placeholder we just added to state
      const aiResult = await streamTouristResponse(
        currentMonument, 
        text, 
        newHistory, 
        (updatedText) => {
          setChatHistory(prev => {
            const copy = [...prev];
            // Update the last message (the model placeholder)
            copy[copy.length - 1] = { role: 'model', text: updatedText };
            return copy;
          });
        }
      );
      
      setIsProcessing(false);

      // 4. Generate Audio from the FULL text once streaming is done
      // This happens while user is reading the text
      const audioBase64 = await generateSpeech(aiResult.text);
      
      // 5. Play Audio
      if (audioBase64) {
        setGameState(prev => ({ ...prev, isAudioPlaying: true }));
        const arrayBuffer = base64ToArrayBuffer(audioBase64);
        const audioBuffer = await decodeAudioData(arrayBuffer);
        await playAudioBuffer(audioBuffer);
        setGameState(prev => ({ ...prev, isAudioPlaying: false }));
      }

      // 6. Check progression
      if (aiResult.isSatisfied) {
        setTimeout(() => {
            handleLevelComplete();
        }, 1500); 
      }

    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      setGameState(prev => ({ ...prev, isAudioPlaying: false }));
    }
  };

  const handleLevelComplete = () => {
    const nextIndex = gameState.currentStageIndex + 1;
    if (nextIndex < MONUMENTS.length) {
      alert("Great explanation! Let's find the next treasure.");
      setGameState(prev => ({
        ...prev,
        currentStageIndex: nextIndex,
        stage: GameStage.MAP_VIEW,
        score: prev.score + 100
      }));
      setChatHistory([]); // Clear chat for next monument
    } else {
      setGameState(prev => ({
        ...prev,
        stage: GameStage.VICTORY,
        score: prev.score + 100
      }));
    }
  };

  return (
    <div className="h-full w-full flex flex-col relative bg-stone-100">
      
      {/* INTRO SCREEN */}
      {gameState.stage === GameStage.INTRO && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-pisaRed text-white p-8 text-center">
          <i className="fas fa-map-marked-alt text-6xl mb-6 text-pisaYellow animate-bounce"></i>
          <h1 className="text-4xl font-bold mb-4 font-serif">Pisa Art Hunt</h1>
          <p className="text-lg mb-8 max-w-md">
            Esplora il centro di Pisa. Trova i monumenti sulla mappa e spiegali in <strong>Inglese</strong> al nostro turista curioso (AI) per vincere!
          </p>
          <button 
            onClick={handleStartGame}
            className="bg-white text-pisaRed px-8 py-4 rounded-full font-bold text-xl shadow-lg hover:scale-105 transition-transform"
          >
            Inizia la Caccia!
          </button>
        </div>
      )}

      {/* VICTORY SCREEN */}
      {gameState.stage === GameStage.VICTORY && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-yellow-400 text-pisaRed p-8 text-center">
          <i className="fas fa-trophy text-6xl mb-6 text-white animate-pulse"></i>
          <h1 className="text-4xl font-bold mb-4">Congratulazioni!</h1>
          <p className="text-xl mb-6">Hai completato il tour di Pisa.</p>
          <div className="bg-white/20 p-4 rounded-xl mb-8">
            <span className="text-5xl font-mono font-bold">{gameState.score}</span>
            <span className="block text-sm uppercase tracking-widest mt-2">Punti Totali</span>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="bg-pisaRed text-white px-8 py-3 rounded-lg font-bold shadow-md"
          >
            Gioca Ancora
          </button>
        </div>
      )}

      {/* TOP BAR */}
      <div className="h-16 bg-white shadow-sm flex items-center justify-between px-4 z-10 shrink-0">
        <div className="flex items-center space-x-2">
          <i className="fas fa-compass text-pisaRed text-xl"></i>
          <h1 className="font-bold text-gray-800">Pisa Explorer</h1>
        </div>
        <div className="bg-gray-100 px-3 py-1 rounded-full text-sm font-mono font-bold text-gray-600">
          Score: {gameState.score}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 relative overflow-hidden">
        
        {/* Map is always rendered but maybe hidden visually or overlaid */}
        <div className={`absolute inset-0 transition-all duration-500 ease-in-out ${gameState.stage === GameStage.INTERACTION ? 'h-1/3' : 'h-full'}`}>
           <MapBoard 
             currentMonumentIndex={gameState.currentStageIndex} 
             onPinClick={handlePinClick} 
           />
           {gameState.stage === GameStage.MAP_VIEW && (
             <div className="absolute bottom-8 left-0 w-full flex justify-center pointer-events-none">
               <div className="bg-black/70 text-white px-6 py-2 rounded-full backdrop-blur-md animate-float">
                  Tocca il PIN rosso per iniziare!
               </div>
             </div>
           )}
        </div>

        {/* Chat Overlay */}
        <div className={`absolute bottom-0 left-0 w-full transition-all duration-500 ease-in-out bg-white shadow-2xl rounded-t-3xl flex flex-col
          ${gameState.stage === GameStage.INTERACTION ? 'h-2/3 translate-y-0' : 'h-0 translate-y-full'}`}
        >
          {gameState.stage === GameStage.INTERACTION && (
             <div className="h-full relative">
                <button 
                  onClick={() => setGameState(prev => ({...prev, stage: GameStage.MAP_VIEW}))}
                  className="absolute -top-12 right-4 bg-white/90 p-2 rounded-full shadow text-gray-600 hover:text-red-500"
                >
                  <i className="fas fa-times"></i> Close
                </button>
                <ChatArea 
                  monument={MONUMENTS[gameState.currentStageIndex]}
                  messages={chatHistory}
                  onSendMessage={handleUserMessage}
                  isProcessing={isProcessing}
                  isPlayingAudio={gameState.isAudioPlaying}
                />
             </div>
          )}
        </div>

      </div>
    </div>
  );
}