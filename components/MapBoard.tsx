import React from 'react';
import { MONUMENTS } from '../constants';
import { Monument } from '../types';

interface MapBoardProps {
  currentMonumentIndex: number;
  onPinClick: (index: number) => void;
}

export const MapBoard: React.FC<MapBoardProps> = ({ currentMonumentIndex, onPinClick }) => {
  return (
    <div className="relative w-full h-full bg-blue-100 overflow-hidden rounded-xl shadow-2xl border-4 border-white">
      {/* Abstract Map Background */}
      <div className="absolute inset-0 bg-[#f0e6d2] opacity-100">
         {/* River Arno */}
        <div className="absolute bottom-12 left-0 w-full h-16 bg-blue-300 transform -skew-y-3 opacity-60"></div>
        {/* Streets (Abstract) */}
        <div className="absolute top-0 left-1/4 w-4 h-full bg-white opacity-40"></div>
        <div className="absolute top-1/3 left-0 w-full h-4 bg-white opacity-40"></div>
        
        {/* City Wall hints */}
        <div className="absolute top-5 left-5 w-32 h-32 border-l-4 border-t-4 border-gray-400 rounded-tl-3xl opacity-30"></div>
      </div>

      {/* Pins */}
      {MONUMENTS.map((monument, index) => {
        const isUnlocked = index <= currentMonumentIndex;
        const isCurrent = index === currentMonumentIndex;
        const isCompleted = index < currentMonumentIndex;

        return (
          <div
            key={monument.id}
            onClick={() => isUnlocked ? onPinClick(index) : null}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 ease-out
              ${isCurrent ? 'scale-125 z-20 animate-bounce' : 'scale-100 z-10'}
              ${!isUnlocked ? 'opacity-50 grayscale cursor-not-allowed' : 'opacity-100'}
            `}
            style={{ left: `${monument.mapX}%`, top: `${monument.mapY}%` }}
          >
            <div className={`flex flex-col items-center group`}>
               {/* Pin Body */}
              <div className={`relative w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-2 border-white
                ${isCompleted ? 'bg-green-500' : isCurrent ? 'bg-pisaRed' : 'bg-gray-400'}
              `}>
                <i className={`fas ${monument.icon} text-white text-xl`}></i>
                
                {/* Status Indicator */}
                {isCompleted && (
                  <div className="absolute -top-1 -right-1 bg-white rounded-full p-1 w-5 h-5 flex items-center justify-center">
                    <i className="fas fa-check text-green-600 text-xs"></i>
                  </div>
                )}
              </div>
              
              {/* Label */}
              <div className={`mt-2 px-2 py-1 bg-white/90 backdrop-blur-sm rounded text-xs font-bold shadow-sm whitespace-nowrap
                 ${isCurrent ? 'text-pisaRed' : 'text-gray-600'}
              `}>
                {monument.name}
              </div>
            </div>
          </div>
        );
      })}
      
      <div className="absolute bottom-4 right-4 bg-white/80 p-2 rounded-lg text-xs text-gray-500">
        <p><i className="fas fa-map-marker-alt text-pisaRed mr-1"></i> Centro di Pisa</p>
      </div>
    </div>
  );
};