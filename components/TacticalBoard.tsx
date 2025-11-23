import React, { useState, useRef } from 'react';
import { Player, TeamColor, DrawingPath, PlayerRole } from '../types';
import { RotateCcw, PenTool, MousePointer2, Circle, Eraser, User, Shield, Target, Activity, Settings2 } from 'lucide-react';

const INITIAL_PLAYERS: Player[] = [
  // Home Team (Red) - 4-3-3
  { id: 'h1', x: 50, y: 90, team: TeamColor.Home, label: 'K', role: 'player', specificRole: 'GK' },
  { id: 'h2', x: 20, y: 75, team: TeamColor.Home, label: '2', role: 'player', specificRole: 'DEF' },
  { id: 'h3', x: 40, y: 75, team: TeamColor.Home, label: '3', role: 'player', specificRole: 'DEF' },
  { id: 'h4', x: 60, y: 75, team: TeamColor.Home, label: '4', role: 'player', specificRole: 'DEF' },
  { id: 'h5', x: 80, y: 75, team: TeamColor.Home, label: '5', role: 'player', specificRole: 'DEF' },
  { id: 'h6', x: 35, y: 60, team: TeamColor.Home, label: '6', role: 'player', specificRole: 'MID' },
  { id: 'h7', x: 65, y: 60, team: TeamColor.Home, label: '8', role: 'player', specificRole: 'MID' },
  { id: 'h8', x: 50, y: 50, team: TeamColor.Home, label: '10', role: 'player', specificRole: 'MID' },
  { id: 'h9', x: 20, y: 35, team: TeamColor.Home, label: '7', role: 'player', specificRole: 'ATT' },
  { id: 'h10', x: 50, y: 30, team: TeamColor.Home, label: '9', role: 'player', specificRole: 'ATT' },
  { id: 'h11', x: 80, y: 35, team: TeamColor.Home, label: '11', role: 'player', specificRole: 'ATT' },
  
  // Away Team (Blue)
  { id: 'a1', x: 50, y: 10, team: TeamColor.Away, label: 'K', role: 'player', specificRole: 'GK' },
  { id: 'a2', x: 30, y: 25, team: TeamColor.Away, label: '3', role: 'player', specificRole: 'DEF' },
  { id: 'a3', x: 70, y: 25, team: TeamColor.Away, label: '4', role: 'player', specificRole: 'DEF' },
  
  // Ball
  { id: 'ball', x: 50, y: 50, team: TeamColor.Neutral, role: 'ball' },
];

export const TacticalBoard: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [paths, setPaths] = useState<DrawingPath[]>([]);
  const [mode, setMode] = useState<'move' | 'draw'>('move');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);

  const boardRef = useRef<HTMLDivElement>(null);

  const selectedPlayer = players.find(p => p.id === selectedPlayerId);

  // Helper to get coordinates relative to the board (0-100 percentage)
  const getCoords = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if (!boardRef.current) return { x: 0, y: 0 };
    const rect = boardRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    let x = ((clientX - rect.left) / rect.width) * 100;
    let y = ((clientY - rect.top) / rect.height) * 100;
    
    // Clamp to board
    x = Math.max(0, Math.min(100, x));
    y = Math.max(0, Math.min(100, y));
    
    return { x, y };
  };

  const updatePlayer = (id: string, updates: Partial<Player>) => {
    setPlayers(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  // --- Move Logic ---
  const handlePointerDownPlayer = (e: React.PointerEvent, id: string) => {
    if (mode !== 'move') return;
    e.stopPropagation(); // Prevent board drawing
    setActiveId(id);
    setSelectedPlayerId(id);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMovePlayer = (e: React.PointerEvent) => {
    if (!activeId || mode !== 'move') return;
    const { x, y } = getCoords(e);
    setPlayers(prev => prev.map(p => p.id === activeId ? { ...p, x, y } : p));
  };

  const handlePointerUpPlayer = (e: React.PointerEvent) => {
    if (activeId) {
      setActiveId(null);
      (e.target as Element).releasePointerCapture(e.pointerId);
    }
  };

  // --- Draw Logic ---
  const handlePointerDownBoard = (e: React.PointerEvent) => {
    if (mode === 'move') {
        setSelectedPlayerId(null); // Deselect when clicking empty space
        return;
    }
    if (mode !== 'draw') return;
    setIsDrawing(true);
    const { x, y } = getCoords(e);
    setCurrentPath([{ x, y }]);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMoveBoard = (e: React.PointerEvent) => {
    if (!isDrawing || mode !== 'draw') return;
    const { x, y } = getCoords(e);
    setCurrentPath(prev => [...prev, { x, y }]);
  };

  const handlePointerUpBoard = (e: React.PointerEvent) => {
    if (isDrawing && mode === 'draw') {
      if (currentPath.length > 1) {
        const newPath: DrawingPath = {
          id: Date.now().toString(),
          points: currentPath,
          color: 'yellow',
          width: 3
        };
        setPaths(prev => [...prev, newPath]);
      }
      setIsDrawing(false);
      setCurrentPath([]);
      (e.target as Element).releasePointerCapture(e.pointerId);
    }
  };

  const resetBoard = () => {
    if(confirm("Weet je zeker dat je het bord wilt resetten?")) {
      setPlayers(INITIAL_PLAYERS);
      setPaths([]);
      setSelectedPlayerId(null);
    }
  };

  const clearLines = () => {
    setPaths([]);
  };

  // Helper for role styling
  const getPlayerClasses = (player: Player) => {
    if (player.role === 'ball') {
      return 'bg-yellow-400 text-black border-2 border-black';
    }

    const isHome = player.team === TeamColor.Home;
    const isGK = player.specificRole === 'GK';

    if (isHome) {
        return isGK 
            ? 'bg-orange-500 text-white border-2 border-white' 
            : 'bg-red-600 text-white border-2 border-white';
    } else {
        // Away
        return isGK 
            ? 'bg-teal-500 text-white border-2 border-white' 
            : 'bg-blue-600 text-white border-2 border-white';
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto p-2">
      {/* Controls */}
      <div className="bg-white p-3 rounded-lg shadow-sm mb-4 flex flex-wrap gap-3 items-center justify-between border border-gray-200">
        <div className="flex gap-2">
           <button 
            onClick={() => setMode('move')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${mode === 'move' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            <MousePointer2 size={18} />
            <span className="hidden sm:inline">Verplaatsen</span>
          </button>
          <button 
            onClick={() => setMode('draw')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${mode === 'draw' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            <PenTool size={18} />
            <span className="hidden sm:inline">Tekenen</span>
          </button>
        </div>

        <div className="flex gap-2">
          <button onClick={clearLines} className="flex items-center gap-2 px-3 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors" title="Lijnen wissen">
            <Eraser size={18} />
            <span className="hidden sm:inline">Lijnen Wissen</span>
          </button>
          <button onClick={resetBoard} className="flex items-center gap-2 px-3 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors" title="Reset Bord">
            <RotateCcw size={18} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Player Editor Panel */}
      {selectedPlayer && selectedPlayer.role !== 'ball' && mode === 'move' && (
        <div className="bg-white p-3 rounded-lg shadow-sm mb-4 border border-blue-100 animate-in fade-in slide-in-from-top-2">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <div className="flex items-center gap-2">
                    <Settings2 size={18} className="text-gray-500" />
                    <span className="font-bold text-sm text-gray-700">Speler Instellingen:</span>
                </div>
                
                <div className="flex flex-wrap gap-4 items-center">
                    {/* Label Input */}
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold uppercase text-gray-500">Rugnr/Label</label>
                        <input 
                            className="w-16 p-1 border rounded text-center text-sm font-bold" 
                            value={selectedPlayer.label || ''} 
                            onChange={(e) => updatePlayer(selectedPlayer.id, { label: e.target.value })}
                            maxLength={3}
                        />
                    </div>
                    
                    {/* Role Selector */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase text-gray-500">Rol:</span>
                        <div className="flex bg-gray-100 rounded-md p-1">
                            {[
                                { id: 'GK', label: 'Keeper', icon: User },
                                { id: 'DEF', label: 'Verdediger', icon: Shield },
                                { id: 'MID', label: 'Middenvelder', icon: Activity },
                                { id: 'ATT', label: 'Aanvaller', icon: Target }
                            ].map((roleType) => (
                                <button
                                    key={roleType.id}
                                    onClick={() => updatePlayer(selectedPlayer.id, { specificRole: roleType.id as PlayerRole })}
                                    title={roleType.label}
                                    className={`p-1.5 rounded transition-all flex items-center gap-1 ${selectedPlayer.specificRole === roleType.id 
                                        ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5' 
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'}`}
                                >
                                    <roleType.icon size={16} />
                                    <span className="text-xs font-medium hidden md:inline">{roleType.id}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Pitch */}
      <div className="flex-grow relative w-full aspect-[2/3] sm:aspect-[3/4] md:aspect-[4/3] max-h-[70vh] bg-green-600 rounded-lg overflow-hidden shadow-inner border-4 border-green-700 select-none touch-none">
        
        {/* Pitch Markings */}
        <div className="absolute inset-4 border-2 border-white/50 rounded-sm pointer-events-none"></div>
        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-white/50 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 w-24 h-24 -ml-12 -mt-12 border-2 border-white/50 rounded-full pointer-events-none"></div>
        <div className="absolute top-4 left-1/2 w-48 h-24 -ml-24 border-2 border-t-0 border-white/50 pointer-events-none"></div>
        <div className="absolute bottom-4 left-1/2 w-48 h-24 -ml-24 border-2 border-b-0 border-white/50 pointer-events-none"></div>

        {/* Interaction Layer (Board) */}
        <div 
          ref={boardRef}
          className="absolute inset-0 z-10 cursor-crosshair"
          onPointerDown={handlePointerDownBoard}
          onPointerMove={handlePointerMoveBoard}
          onPointerUp={handlePointerUpBoard}
          style={{ cursor: mode === 'move' ? 'default' : 'crosshair' }}
        >
            {/* SVG Layer for Drawings */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {paths.map((path) => {
                    const d = path.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`).join(' ');
                    return (
                        <path 
                            key={path.id} 
                            d={d} 
                            stroke={path.color} 
                            strokeWidth={path.width} 
                            fill="none" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                        />
                    );
                })}
                {isDrawing && currentPath.length > 1 && (
                     <path 
                     d={currentPath.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`).join(' ')} 
                     stroke="yellow" 
                     strokeWidth={3} 
                     fill="none" 
                     strokeLinecap="round" 
                     strokeLinejoin="round"
                 />
                )}
            </svg>

            {/* Players */}
            {players.map((player) => (
                <div
                    key={player.id}
                    onPointerDown={(e) => handlePointerDownPlayer(e, player.id)}
                    onPointerMove={handlePointerMovePlayer}
                    onPointerUp={handlePointerUpPlayer}
                    className={`absolute w-8 h-8 -ml-4 -mt-4 rounded-full flex items-center justify-center text-xs font-bold shadow-md cursor-grab active:cursor-grabbing transition-transform z-20 select-none
                        ${getPlayerClasses(player)}
                        ${selectedPlayerId === player.id ? 'ring-4 ring-yellow-300 scale-110 z-30' : ''}
                    `}
                    style={{ 
                        left: `${player.x}%`, 
                        top: `${player.y}%`,
                        touchAction: 'none'
                    }}
                >
                    {player.role === 'ball' ? <Circle size={12} fill="currentColor" /> : player.label}
                </div>
            ))}
        </div>
      </div>
      <p className="text-center text-sm text-gray-500 mt-2">
        {mode === 'move' ? 'Klik op een speler om details te wijzigen, of sleep om te verplaatsen.' : 'Teken lijnen op het veld.'}
      </p>
    </div>
  );
};