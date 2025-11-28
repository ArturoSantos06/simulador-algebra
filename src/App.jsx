import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Plus, Info, Pause, TrendingDown } from 'lucide-react';

const LinearRegressionApp = () => {
  // --- ESTADO ---
  const [points, setPoints] = useState([]);
  const [m, setM] = useState(0); 
  const [b, setB] = useState(0);
  const [learningRate, setLearningRate] = useState(0.05);
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [error, setError] = useState(0);
  const [costHistory, setCostHistory] = useState([]); 

  const requestRef = useRef();

  // --- LÓGICA MATEMÁTICA (GRADIENTE) ---
  const trainStep = () => {
    if (points.length === 0) return;

    let mGradient = 0;
    let bGradient = 0;
    let totalError = 0;
    const N = points.length;

    points.forEach(point => {
      const x = point.x;
      const y = point.y;
      const guess = m * x + b;
      const errorVal = y - guess; 
      
      totalError += (errorVal ** 2);

      // Derivadas Parciales
      mGradient += -(2/N) * x * errorVal;
      bGradient += -(2/N) * errorVal;
    });

    const currentCost = totalError / N;

    setM(prevM => prevM - (learningRate * mGradient));
    setB(prevB => prevB - (learningRate * bGradient));
    setError(currentCost);
    setEpoch(prev => prev + 1);
    
    setCostHistory(prev => [...prev, currentCost].slice(-100));
  };

  // --- ANIMACIÓN ---
  const animate = () => {
    trainStep();
    if (isTraining) {
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    if (isTraining) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestRef.current);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isTraining, m, b]);

  // --- INTERFAZ ---
  const handleCanvasClick = (e) => {
    const rect = e.target.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; 
    const y = 1 - ((e.clientY - rect.top) / rect.height);
    setPoints([...points, { x, y }]);
  };

  const resetModel = () => {
    setM(0);
    setB(0);
    setEpoch(0);
    setError(0);
    setCostHistory([]);
    setIsTraining(false);
  };

  const clearPoints = () => {
    setPoints([]);
    resetModel();
  };

  // Cálculos para visualización
  const y1 = m * 0 + b; 
  const y2 = m * 1 + b;
  const scale = 350; 

  // Normalizar gráfica de costo para SVG
  const maxCost = Math.max(...costHistory, 1);
  const costPoints = costHistory.map((c, i) => {
    const x = (i / (costHistory.length - 1 || 1)) * 100;
    const y = 100 - (c / maxCost) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex flex-col items-center min-h-screen bg-slate-50 p-6 font-sans text-gray-800">
      
      <header className="mb-8 text-center max-w-3xl">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Simulador de Descenso del Gradiente</h1>
        <p className="text-gray-600">Arturo Santos López</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
        
        {/* PANEL IZQUIERDO: SIMULACIÓN */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center">
          <h2 className="text-lg font-semibold mb-4 text-slate-700 w-full flex justify-between items-center">
            1. Espacio de Datos (Álgebra Lineal)
          </h2>
          
          <div 
            className="w-[350px] h-[350px] bg-white border border-slate-300 rounded relative cursor-crosshair overflow-hidden shadow-inner"
            onClick={handleCanvasClick}
          >
            {/* Grid */}
            <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 pointer-events-none opacity-10">
               {[...Array(25)].map((_, i) => <div key={i} className="border border-slate-900"></div>)}
            </div>

            {points.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-400 text-sm">
                Clic para agregar puntos de datos
              </div>
            )}

            <svg width="350" height="350" className="absolute inset-0 pointer-events-none">
              {points.map((p, i) => (
                <circle key={i} cx={p.x * scale} cy={(1 - p.y) * scale} r="4" fill="#3B82F6" opacity="0.8" />
              ))}
              {points.length > 0 && (
                <line 
                  x1="0" y1={(1 - y1) * scale} 
                  x2={scale} y2={(1 - y2) * scale} 
                  stroke="#EF4444" strokeWidth="3"
                  strokeDasharray={isTraining ? "0" : "5,5"} 
                />
              )}
            </svg>
          </div>
          <div className="mt-4 flex gap-2 w-full max-w-[350px]">
            <button onClick={() => setIsTraining(!isTraining)} className={`flex-1 py-2 px-4 rounded font-medium text-white transition ${isTraining ? 'bg-orange-500' : 'bg-blue-600 hover:bg-blue-700'}`}>
              {isTraining ? <><Pause size={16} className="inline mr-1"/> Pausar</> : <><Play size={16} className="inline mr-1"/> Entrenar Modelo</>}
            </button>
            <button onClick={clearPoints} className="px-3 bg-slate-200 rounded hover:bg-slate-300"><Plus size={20} className="rotate-45 text-slate-600"/></button>
            <button onClick={resetModel} className="px-3 bg-slate-200 rounded hover:bg-slate-300"><RotateCcw size={18} className="text-slate-600"/></button>
          </div>
        </div>

        {/* PANEL DERECHO: MÉTRICAS Y GRÁFICA */}
        <div className="flex flex-col gap-6">
          
          {/* Tarjeta de Métricas */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h2 className="text-lg font-semibold mb-4 text-slate-700 flex gap-2 items-center">
               <Info size={20}/> Parámetros del Modelo
             </h2>
             <div className="grid grid-cols-2 gap-4 font-mono text-sm">
               <div className="bg-slate-50 p-3 rounded border">
                 <div className="text-slate-500 text-xs">Pendiente (m)</div>
                 <div className="text-blue-600 font-bold text-lg">{m.toFixed(4)}</div>
               </div>
               <div className="bg-slate-50 p-3 rounded border">
                 <div className="text-slate-500 text-xs">Intersección (b)</div>
                 <div className="text-green-600 font-bold text-lg">{b.toFixed(4)}</div>
               </div>
               <div className="bg-slate-50 p-3 rounded border col-span-2 flex justify-between items-center">
                 <div>
                   <div className="text-slate-500 text-xs">Costo (MSE)</div>
                   <div className={`font-bold text-lg ${error < 0.005 ? 'text-green-500' : 'text-orange-500'}`}>{error.toFixed(6)}</div>
                 </div>
                 <div className="text-right">
                    <div className="text-slate-500 text-xs">Epochs</div>
                    <div className="text-slate-800 font-bold">{epoch}</div>
                 </div>
               </div>
             </div>
          </div>

          {/* Gráfica de Convergencia */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1">
            <h2 className="text-lg font-semibold mb-4 text-slate-700 w-full flex justify-between items-center">
              2. Convergencia (Cálculo)
            </h2>
            <div className="w-full h-40 bg-slate-50 border border-slate-200 rounded relative overflow-hidden flex items-end">
               {costHistory.length > 1 ? (
                 <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                   <polyline
                     fill="none"
                     stroke="#10B981"
                     strokeWidth="2"
                     points={costPoints}
                     vectorEffect="non-scaling-stroke"
                   />
                 </svg>
               ) : (
                 <div className="w-full text-center text-slate-400 text-sm mb-16">Inicia el entrenamiento para ver la curva</div>
               )}
            </div>
            <p className="text-xs text-slate-500 mt-2 text-center">
              Visualización de la función de costo J(θ) disminuyendo
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LinearRegressionApp;