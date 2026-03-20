import React, { useState, useEffect, useRef } from 'react';
import { Car, Caravan, Box, Plus, Trash2, Settings, Users, AlertTriangle, Home } from 'lucide-react';

type Location = 'car' | 'roofbox' | 'caravan' | 'home';

interface Item {
  id: string;
  name: string;
  weight: number;
  location: Location;
}

interface Passenger {
  id: string;
  name: string;
  weight: number;
  isDriver?: boolean;
  location?: 'car' | 'home';
}

interface VehicleData {
  car: { curbWeight: number; grossWeight: number; maxTowing: number; maxRoofLoad: number; };
  caravan: { curbWeight: number; grossWeight: number; };
  items: Item[];
  passengers: Passenger[];
}

function ProgressBar({ segments }: { segments: { weight: number, pct: number, color: string, label: string }[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{x1: number, y1: number, x2: number, y2: number, colorClass: string}[]>([]);

  useEffect(() => {
    const updateLines = () => {
      if (!containerRef.current) return;
      const container = containerRef.current;
      const segmentEls = container.querySelectorAll('.pb-segment');
      const labelEls = container.querySelectorAll('.pb-label');
      
      const containerRect = container.getBoundingClientRect();
      
      const newLines = [];
      let index = 0;
      for (let i = 0; i < segments.length; i++) {
        if (segments[i].pct > 0) {
          const segEl = segmentEls[index];
          const labelEl = labelEls[index];
          if (segEl && labelEl) {
            const segRect = segEl.getBoundingClientRect();
            const labelRect = labelEl.getBoundingClientRect();
            
            newLines.push({
              x1: segRect.left + segRect.width / 2 - containerRect.left,
              y1: 32, // h-8 = 32px
              x2: labelRect.left + labelRect.width / 2 - containerRect.left,
              y2: labelRect.top - containerRect.top,
              colorClass: segments[i].color.split(' ')[0].replace('bg-', 'stroke-')
            });
          }
          index++;
        }
      }
      setLines(newLines);
    };

    const timer = setTimeout(updateLines, 50);
    window.addEventListener('resize', updateLines);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateLines);
    };
  }, [segments]);

  return (
    <div className="mt-4 w-full relative" ref={containerRef}>
      <div className="w-full h-8 rounded-full overflow-hidden flex shadow-inner bg-black/5 relative z-10">
        {segments.map((seg, i) => seg.pct > 0 ? (
          <div key={i} style={{ width: `${seg.pct}%` }} className={`pb-segment h-full flex items-center justify-center text-white text-xs font-bold ${seg.color} border-r border-white/20 last:border-0 transition-all duration-500`} title={seg.label}>
            <span className="truncate px-1">{seg.pct >= 8 && seg.weight > 0 ? Math.round(seg.weight) : ''}</span>
          </div>
        ) : null)}
      </div>
      
      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-0" style={{ minHeight: '60px', overflow: 'visible' }}>
        {lines.map((line, i) => (
          <line 
            key={i} 
            x1={line.x1} 
            y1={line.y1} 
            x2={line.x2} 
            y2={line.y2} 
            className={`${line.colorClass} opacity-70`} 
            strokeWidth="1.5" 
          />
        ))}
      </svg>

      <div className="w-full flex mt-4 px-1 overflow-visible relative z-10">
        {segments.map((seg, i) => seg.pct > 0 ? (
          <div key={i} style={{ flexBasis: `${seg.pct}%`, flexGrow: seg.pct, flexShrink: 1 }} className="flex flex-col items-center justify-start min-w-[min-content] px-0.5">
            <div className={`pb-label text-white text-[10px] px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap ${seg.color.split(' ')[0]}`}>
              {seg.label}
            </div>
          </div>
        ) : null)}
      </div>
    </div>
  );
}

function LocationButtons({ currentLocation, onMove }: { currentLocation: Location, onMove: (loc: Location) => void }) {
  const locations: { id: Location, icon: React.ElementType, title: string, activeColor: string }[] = [
    { id: 'car', icon: Car, title: 'Bil', activeColor: 'bg-blue-500 text-white border-blue-600' },
    { id: 'roofbox', icon: Box, title: 'Takbox', activeColor: 'bg-sky-500 text-white border-sky-600' },
    { id: 'caravan', icon: Caravan, title: 'Husvagn', activeColor: 'bg-emerald-500 text-white border-emerald-600' },
    { id: 'home', icon: Home, title: 'Hemma', activeColor: 'bg-slate-500 text-white border-slate-600' },
  ];

  return (
    <div className="flex items-center gap-3 mt-2">
      <div className="bg-white/30 rounded-lg p-2 border border-white/40">
        <div className="text-[10px] text-slate-500 font-medium mb-1 px-1 uppercase tracking-wider">Flytta</div>
        <div className="flex gap-1">
          {locations.map(loc => {
            const isActive = currentLocation === loc.id;
            return (
              <button
                key={loc.id}
                onClick={() => !isActive && onMove(loc.id)}
                disabled={isActive}
                className={`w-8 h-8 rounded-md flex items-center justify-center transition-all ${
                  isActive 
                    ? `${loc.activeColor} shadow-sm cursor-default` 
                    : 'bg-white/40 text-slate-400 hover:bg-white/60 hover:text-slate-600 border border-white/50'
                }`}
                title={isActive ? `Finns i ${loc.title}` : `Flytta till ${loc.title}`}
              >
                <loc.icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PassengerLocationButtons({ currentLocation, onMove }: { currentLocation: 'car' | 'home', onMove: (loc: 'car' | 'home') => void }) {
  const locations: { id: 'car' | 'home', icon: React.ElementType, title: string, activeColor: string }[] = [
    { id: 'car', icon: Car, title: 'Bil', activeColor: 'bg-blue-500 text-white border-blue-600' },
    { id: 'home', icon: Home, title: 'Hemma', activeColor: 'bg-slate-500 text-white border-slate-600' },
  ];

  return (
    <div className="flex items-center gap-3 mt-2">
      <div className="bg-white/30 rounded-lg p-2 border border-white/40">
        <div className="text-[10px] text-slate-500 font-medium mb-1 px-1 uppercase tracking-wider">Flytta</div>
        <div className="flex gap-1">
          {locations.map(loc => {
            const isActive = currentLocation === loc.id;
            return (
              <button
                key={loc.id}
                onClick={() => !isActive && onMove(loc.id)}
                disabled={isActive}
                className={`w-8 h-8 rounded-md flex items-center justify-center transition-all ${
                  isActive 
                    ? `${loc.activeColor} shadow-sm cursor-default` 
                    : 'bg-white/40 text-slate-400 hover:bg-white/60 hover:text-slate-600 border border-white/50'
                }`}
                title={isActive ? `Finns i ${loc.title}` : `Flytta till ${loc.title}`}
              >
                <loc.icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<VehicleData | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemWeight, setNewItemWeight] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showPassengers, setShowPassengers] = useState(false);
  const [collapsedLocations, setCollapsedLocations] = useState<Record<Location, boolean>>({
    car: false,
    roofbox: false,
    caravan: false,
    home: false
  });

  const toggleLocationCollapse = (location: Location) => {
    setCollapsedLocations(prev => ({
      ...prev,
      [location]: !prev[location]
    }));
  };

  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(fetchedData => {
         if (!fetchedData || Object.keys(fetchedData).length === 0 || !fetchedData.car) {
           setData({
             car: { curbWeight: 0, grossWeight: 5000, maxTowing: 5000, maxRoofLoad: 100 },
             caravan: { curbWeight: 0, grossWeight: 5000 },
             items: [],
             passengers: [{ id: 'driver', name: 'Förare', weight: 75, isDriver: true, location: 'car' }]
           });
         } else {
           setData({
             ...fetchedData,
             passengers: (fetchedData.passengers || [{ id: 'driver', name: 'Förare', weight: 75, isDriver: true }]).map((p: any) => ({ ...p, location: p.location || 'car' }))
           });
         }
      })
      .catch(err => console.error("Failed to load data", err));
  }, []);

  const saveData = async (newData: VehicleData) => {
    setData(newData);
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData)
      });
    } catch (err) {
      console.error("Failed to save data", err);
    }
  };

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Laddar data...</div>;
  }

  // Ensure passengers array exists (for backward compatibility)
  const passengers = data.passengers || [{ id: 'driver', name: 'Förare', weight: 75, isDriver: true }];

  const handleAddItem = (location: Location) => {
    if (!newItemName || !newItemWeight) return;
    
    const weight = parseFloat(newItemWeight);
    if (isNaN(weight)) return;

    const newItem: Item = {
      id: Date.now().toString(),
      name: newItemName,
      weight,
      location
    };

    saveData({
      ...data,
      items: [...data.items, newItem]
    });

    setNewItemName('');
    setNewItemWeight('');
  };

  const handleDeleteItem = (id: string) => {
    saveData({
      ...data,
      items: data.items.filter(item => item.id !== id)
    });
  };

  const handleMoveItem = (id: string, newLocation: Location) => {
    saveData({
      ...data,
      items: data.items.map(item => item.id === id ? { ...item, location: newLocation } : item)
    });
  };

  const handleCaravanSpecChange = (field: keyof VehicleData['caravan'], value: string) => {
    const numValue = parseFloat(value) || 0;
    saveData({
      ...data,
      caravan: { ...data.caravan, [field]: numValue }
    });
  };

  const handleCarSpecChange = (field: keyof VehicleData['car'], value: string) => {
    const numValue = parseFloat(value) || 0;
    saveData({
      ...data,
      car: { ...data.car, [field]: numValue }
    });
  };

  const handleAddPassenger = () => {
    const newPassenger: Passenger = {
      id: Date.now().toString(),
      name: `Passagerare ${passengers.length + 1}`,
      weight: 75
    };
    saveData({
      ...data,
      passengers: [...passengers, newPassenger]
    });
  };

  const handleUpdatePassenger = (id: string, field: keyof Passenger, value: string | number) => {
    saveData({
      ...data,
      passengers: passengers.map(p => p.id === id ? { ...p, [field]: value } : p)
    });
  };

  const handleDeletePassenger = (id: string) => {
    saveData({
      ...data,
      passengers: passengers.filter(p => p.id !== id)
    });
  };

  // Calculations
  const carItemsWeight = data.items.filter(i => i.location === 'car').reduce((sum, i) => sum + i.weight, 0);
  const roofboxItemsWeight = data.items.filter(i => i.location === 'roofbox').reduce((sum, i) => sum + i.weight, 0);
  const caravanItemsWeight = data.items.filter(i => i.location === 'caravan').reduce((sum, i) => sum + i.weight, 0);

  // Driver is included in curb weight as 75kg. We calculate the difference.
  const passengersWeightDiff = passengers.reduce((sum, p) => {
    if (p.location === 'home') {
      return p.isDriver ? sum - 75 : sum;
    } else {
      return p.isDriver ? sum + (p.weight - 75) : sum + p.weight;
    }
  }, 0);

  const carCurrentWeight = data.car.curbWeight + carItemsWeight + roofboxItemsWeight + passengersWeightDiff;
  const caravanCurrentWeight = data.caravan.curbWeight + caravanItemsWeight;
  
  const carOverweight = carCurrentWeight > data.car.grossWeight;
  const roofboxOverweight = roofboxItemsWeight > data.car.maxRoofLoad;
  const caravanOverweight = caravanCurrentWeight > data.caravan.grossWeight;
  const towingOverweight = caravanCurrentWeight > data.car.maxTowing;

  const totalTrainWeight = carCurrentWeight + caravanCurrentWeight;
  const totalCurbWeight = data.car.curbWeight + data.caravan.curbWeight;
  const maxTrainWeight = data.car.grossWeight + data.car.maxTowing;
  const trainOverweight = totalTrainWeight > maxTrainWeight;
  const trainCurbPct = Math.min(100, (totalCurbWeight / (maxTrainWeight || 1)) * 100);
  const trainPayloadPct = Math.min(100 - trainCurbPct, Math.max(0, ((totalTrainWeight - totalCurbWeight) / (maxTrainWeight || 1)) * 100));

  const carPayloadWeight = carItemsWeight + passengersWeightDiff;
  const carCurbPct = Math.min(100, (data.car.curbWeight / (data.car.grossWeight || 1)) * 100);
  const carPassengersPct = Math.min(100 - carCurbPct, Math.max(0, (passengersWeightDiff / (data.car.grossWeight || 1)) * 100));
  const carLuggagePct = Math.min(100 - carCurbPct - carPassengersPct, Math.max(0, (carItemsWeight / (data.car.grossWeight || 1)) * 100));
  const roofboxPct = Math.min(100 - carCurbPct - carPassengersPct - carLuggagePct, Math.max(0, (roofboxItemsWeight / (data.car.grossWeight || 1)) * 100));
  
  const caravanCurbPct = Math.min(100, (data.caravan.curbWeight / (data.caravan.grossWeight || 1)) * 100);
  const caravanAddedPct = Math.min(100 - caravanCurbPct, Math.max(0, ((caravanCurrentWeight - data.caravan.curbWeight) / (data.caravan.grossWeight || 1)) * 100));

  // Liquid Glass CSS Classes
  const glassCard = "bg-white/60 backdrop-blur-xl border border-white/40 shadow-xl rounded-2xl overflow-hidden";
  const glassHeader = "bg-white/40 border-b border-white/30 p-4";
  const glassPlate = "bg-white/50 rounded-xl p-4 border border-white/20 shadow-sm";
  const glassInput = "w-full bg-white/50 border border-white/40 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none placeholder-slate-400 transition-all";
  const glassButton = "bg-white/60 hover:bg-white/80 border border-white/50 shadow-sm text-slate-700 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-sky-50 to-slate-100 text-slate-800 font-sans pb-12">
      {/* Header */}
      <header className="bg-white/40 backdrop-blur-md border-b border-white/30 shadow-sm py-4 px-4 md:px-8 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2 text-blue-900" title="Applikationens namn">
              <Car className="w-6 h-6 text-blue-600" /> Packningskalkylator
            </h1>
            <p className="text-blue-700/70 text-xs md:text-sm mt-1 font-medium" title="Bilens registreringsnummer">Bil: OXW980</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowPassengers(!showPassengers)}
              className={`p-2 rounded-xl transition-all ${showPassengers ? 'bg-blue-100 text-blue-700 shadow-inner' : 'bg-white/60 text-slate-600 hover:bg-white/80 shadow-sm border border-white/50'}`}
              title="Hantera passagerare"
            >
              <Users className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-xl transition-all ${showSettings ? 'bg-blue-100 text-blue-700 shadow-inner' : 'bg-white/60 text-slate-600 hover:bg-white/80 shadow-sm border border-white/50'}`}
              title="Inställningar för vikter"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-8">
        
        {/* Total Train Weight Section */}
        <section className={`${glassCard} p-6`}>
          <div className="flex justify-between items-end mb-2">
            <h2 className="text-lg font-semibold text-slate-800" title="Total tågvikt (Bil + Husvagn)">Total Tågvikt</h2>
            <div className="text-right">
              <span className="font-bold text-2xl text-blue-900 leading-none">{totalTrainWeight} kg</span>
              <div className="text-xs text-slate-500 font-medium mt-1">Max: {maxTrainWeight} kg</div>
            </div>
          </div>
          <ProgressBar segments={[
            { weight: totalCurbWeight, pct: trainCurbPct, color: 'bg-slate-600', label: 'Tjänstevikt' },
            { weight: totalTrainWeight - totalCurbWeight, pct: trainPayloadPct, color: trainOverweight ? 'bg-red-500' : 'bg-slate-400', label: 'Lastvikt' }
          ]} />
          {trainOverweight && (
            <p className="text-sm text-red-600 flex items-center gap-1 mt-4 font-medium" title="Varning: Tågvikten är för hög!">
              <AlertTriangle className="w-4 h-4" /> Överlast! Tågvikten överstiger bilens maximala tillåtna tågvikt ({maxTrainWeight} kg).
            </p>
          )}
        </section>

        {/* Settings Section (Hidden by default) */}
        {showSettings && (
          <section className={`${glassCard} p-6 animate-in fade-in slide-in-from-top-4 duration-300`}>
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-slate-800" title="Ändra fordonens grundvikter">
              <Settings className="w-5 h-5 text-slate-500" /> Fordonsvikter
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className={glassPlate}>
                <h3 className="font-medium mb-4 flex items-center gap-2 text-blue-800"><Car className="w-4 h-4"/> Bil</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Bilens vikt utan last">Tjänstevikt</label>
                    <input type="number" value={data.car.curbWeight || ''} onChange={(e) => handleCarSpecChange('curbWeight', e.target.value)} className={glassInput} />
                  </div>
                  <div>
                    <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Maximal tillåten vikt för bilen">Totalvikt</label>
                    <input type="number" value={data.car.grossWeight || ''} onChange={(e) => handleCarSpecChange('grossWeight', e.target.value)} className={glassInput} />
                  </div>
                  <div>
                    <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Maximal vikt bilen får dra">Max släpvagnsvikt</label>
                    <input type="number" value={data.car.maxTowing || ''} onChange={(e) => handleCarSpecChange('maxTowing', e.target.value)} className={glassInput} />
                  </div>
                  <div>
                    <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Maximal vikt på taket">Max taklast</label>
                    <input type="number" value={data.car.maxRoofLoad || ''} onChange={(e) => handleCarSpecChange('maxRoofLoad', e.target.value)} className={glassInput} />
                  </div>
                </div>
              </div>
              <div className={glassPlate}>
                <h3 className="font-medium mb-4 flex items-center gap-2 text-emerald-800"><Caravan className="w-4 h-4"/> Husvagn</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Husvagnens vikt utan last">Tjänstevikt</label>
                    <input type="number" value={data.caravan.curbWeight || ''} onChange={(e) => handleCaravanSpecChange('curbWeight', e.target.value)} className={glassInput} />
                  </div>
                  <div>
                    <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Maximal tillåten vikt för husvagnen">Totalvikt</label>
                    <input type="number" value={data.caravan.grossWeight || ''} onChange={(e) => handleCaravanSpecChange('grossWeight', e.target.value)} className={glassInput} />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Passengers Section (Hidden by default) */}
        {showPassengers && (
          <section className={`${glassCard} p-6 animate-in fade-in slide-in-from-top-4 duration-300`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-800" title="Hantera passagerare i bilen">
                <Users className="w-5 h-5 text-blue-500" /> Passagerare
              </h2>
              <button onClick={handleAddPassenger} className="text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1" title="Lägg till en ny passagerare">
                <Plus className="w-4 h-4" /> Ny passagerare
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-4 px-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                <div className="col-span-6 md:col-span-7">Namn</div>
                <div className="col-span-4 md:col-span-4">Vikt (kg)</div>
                <div className="col-span-2 md:col-span-1 text-right"></div>
              </div>
              {passengers.map(p => (
                <div key={p.id} className={`${glassPlate} flex items-center gap-4 py-2`}>
                  <div className="col-span-6 md:col-span-7 flex-1">
                    <input 
                      type="text" 
                      value={p.name} 
                      onChange={(e) => handleUpdatePassenger(p.id, 'name', e.target.value)}
                      className="w-full bg-transparent border-none focus:ring-0 p-0 font-medium text-slate-700"
                      readOnly={p.isDriver}
                      title={p.isDriver ? "Förarens namn kan inte ändras" : "Ändra namn"}
                    />
                    {p.isDriver && <span className="text-[10px] uppercase tracking-wider text-slate-400 block mt-0.5">75kg ingår i tjänstevikt</span>}
                  </div>
                  <div className="w-24">
                    <input 
                      type="number" 
                      value={p.weight || ''} 
                      onChange={(e) => handleUpdatePassenger(p.id, 'weight', parseFloat(e.target.value) || 0)}
                      className={`${glassInput} py-1.5`}
                      title="Ändra vikt"
                    />
                  </div>
                  <div className="w-8 text-right">
                    {!p.isDriver && (
                      <button onClick={() => handleDeletePassenger(p.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50/50 rounded-lg transition-colors" title="Ta bort passagerare">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-right text-sm text-slate-500" title="Total vikt som påverkar lastvikten">
              Påverkan på lastvikt: <span className="font-semibold text-slate-700">{passengersWeightDiff > 0 ? '+' : ''}{passengersWeightDiff} kg</span>
            </div>
          </section>
        )}

        {/* Add Item Form */}
        <section className={`${glassCard} p-6`}>
          <h2 className="text-lg font-semibold mb-4 text-slate-800" title="Formulär för att lägga till ny packning">Lägg till föremål</h2>
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Vad väger du in?">Namn</label>
              <input 
                type="text" 
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="T.ex. Förtält, Grill"
                className={glassInput}
                title="Skriv in namnet på föremålet"
              />
            </div>
            <div className="w-full md:w-32">
              <label className="text-slate-500 text-xs font-medium uppercase tracking-wider block mb-1" title="Hur mycket väger det?">Vikt (kg)</label>
              <input 
                type="number" 
                min="0"
                step="0.1"
                value={newItemWeight}
                onChange={(e) => setNewItemWeight(e.target.value)}
                placeholder="0"
                className={glassInput}
                title="Skriv in vikten i kilogram"
              />
            </div>
            <div className="w-full md:w-auto flex flex-wrap gap-2">
              <button 
                onClick={() => handleAddItem('car')}
                className="flex-1 md:flex-none bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 h-[42px]"
                title="Lägg till i bilen"
              >
                <Plus className="w-4 h-4" /> <Car className="w-4 h-4 hidden sm:block" /> Bil
              </button>
              <button 
                onClick={() => handleAddItem('roofbox')}
                className="flex-1 md:flex-none bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 border border-sky-200 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 h-[42px]"
                title="Lägg till i takboxen"
              >
                <Plus className="w-4 h-4" /> <Box className="w-4 h-4 hidden sm:block" /> Takbox
              </button>
              <button 
                onClick={() => handleAddItem('caravan')}
                className="flex-1 md:flex-none bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 h-[42px]"
                title="Lägg till i husvagnen"
              >
                <Plus className="w-4 h-4" /> <Caravan className="w-4 h-4 hidden sm:block" /> Husvagn
              </button>
              <button 
                onClick={() => handleAddItem('home')}
                className="flex-1 md:flex-none bg-slate-500/10 hover:bg-slate-500/20 text-slate-700 border border-slate-200 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 h-[42px]"
                title="Lägg till hemma"
              >
                <Plus className="w-4 h-4" /> <Home className="w-4 h-4 hidden sm:block" /> Hemma
              </button>
            </div>
          </div>
        </section>

        {/* Locations Grid */}
        <section className="space-y-6">
          
          {/* Car Column */}
          <div className={glassCard}>
            <div className={`${glassHeader} ${carOverweight ? 'bg-red-50/50' : ''}`}>
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold flex items-center gap-2 text-blue-900" title="Packning inuti bilen">
                  <Car className="w-5 h-5 text-blue-600" /> Bil
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold px-2 py-1 rounded-lg border ${carOverweight ? 'bg-red-100/80 text-red-700 border-red-200' : 'bg-white/60 text-blue-800 border-white/50'}`} title="Aktuell vikt / Max tillåten vikt">
                    {carCurrentWeight} / {data.car.grossWeight} kg
                  </span>
                  <button 
                    onClick={() => toggleLocationCollapse('car')}
                    className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded-lg transition-colors"
                    title={collapsedLocations['car'] ? 'Expandera' : 'Kollapsa'}
                  >
                    <svg className={`w-4 h-4 transition-transform ${collapsedLocations['car'] ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>
              {carOverweight && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-2 font-medium" title="Varning: Bilen är för tung!">
                  <AlertTriangle className="w-3 h-3" /> Överlast! Bilen väger för mycket.
                </p>
              )}
              <ProgressBar segments={[
                { weight: data.car.curbWeight, pct: carCurbPct, color: 'bg-blue-800', label: 'Tjänstevikt' },
                { weight: passengersWeightDiff, pct: carPassengersPct, color: carOverweight ? 'bg-red-600' : 'bg-blue-600', label: 'Passagerare' },
                { weight: carItemsWeight, pct: carLuggagePct, color: carOverweight ? 'bg-red-500' : 'bg-blue-500', label: 'Packning' },
                { weight: roofboxItemsWeight, pct: roofboxPct, color: carOverweight ? 'bg-red-400' : 'bg-sky-400', label: 'Takbox' }
              ]} />
            </div>
            <div className={`p-4 flex-1 bg-white/20 ${collapsedLocations['car'] ? 'py-3' : 'overflow-y-auto min-h-[300px]'}`}>
              {collapsedLocations['car'] ? (
                <div className="text-center py-2">
                  <p className="text-sm text-slate-500 font-medium">
                    {passengers.filter(p => p.location !== 'home').length} passagerare, {data.items.filter(i => i.location === 'car').length} föremål
                  </p>
                </div>
              ) : (
                <>
                  {/* Passengers List in Car */}
                  {passengers.filter(p => p.location !== 'home').length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">Passagerare</h4>
                      <ul className="space-y-2">
                        {passengers.filter(p => p.location !== 'home').map(p => (
                          <li key={p.id} className={`${glassPlate} flex flex-col gap-1 py-2 px-3`}>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="overflow-hidden">
                                <p className="font-medium text-sm text-slate-700 truncate" title={p.name}>{p.name}</p>
                                <p className="text-xs text-slate-500">{p.weight} kg {p.isDriver && '(75kg ingår i tj.vikt)'}</p>
                              </div>
                            </div>
                            <PassengerLocationButtons currentLocation={p.location || 'car'} onMove={(loc) => handleUpdatePassenger(p.id, 'location', loc)} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">Packning</h4>
                  {data.items.filter(i => i.location === 'car').length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-4 italic">Ingen packning i bilen</p>
                  ) : (
                    <ul className="space-y-2">
                      {data.items.filter(i => i.location === 'car').map(item => (
                        <li key={item.id} className={`${glassPlate} group relative`}>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="overflow-hidden">
                              <p className="font-medium text-sm text-slate-700 truncate" title={item.name}>{item.name}</p>
                              <p className="text-xs text-slate-500 font-medium">{item.weight} kg</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <LocationButtons currentLocation={item.location} onMove={(loc) => handleMoveItem(item.id, loc)} />
                              <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50/50 rounded-lg transition-colors" title="Ta bort föremål">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Roofbox Column */}
          <div className={glassCard}>
            <div className={`${glassHeader} ${roofboxOverweight ? 'bg-red-50/50' : ''}`}>
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold flex items-center gap-2 text-sky-900" title="Packning i takboxen">
                  <Box className="w-5 h-5 text-sky-600" /> Takbox
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold px-2 py-1 rounded-lg border ${roofboxOverweight ? 'bg-red-100/80 text-red-700 border-red-200' : 'bg-white/60 text-sky-800 border-white/50'}`} title="Aktuell vikt / Max tillåten taklast">
                    {roofboxItemsWeight} / {data.car.maxRoofLoad} kg
                  </span>
                  <button 
                    onClick={() => toggleLocationCollapse('roofbox')}
                    className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded-lg transition-colors"
                    title={collapsedLocations['roofbox'] ? 'Expandera' : 'Kollapsa'}
                  >
                    <svg className={`w-4 h-4 transition-transform ${collapsedLocations['roofbox'] ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>
              {roofboxOverweight && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-2 font-medium" title="Varning: Takboxen är för tung!">
                  <AlertTriangle className="w-3 h-3" /> Överlast! Takboxen väger för mycket.
                </p>
              )}
              <ProgressBar segments={[
                { weight: roofboxItemsWeight, pct: Math.min(100, (roofboxItemsWeight / (data.car.maxRoofLoad || 1)) * 100), color: roofboxOverweight ? 'bg-red-500' : 'bg-sky-500', label: 'Packning' }
              ]} />
            </div>
            <div className={`p-4 flex-1 bg-white/20 ${collapsedLocations['roofbox'] ? 'py-3' : 'overflow-y-auto min-h-[300px]'}`}>
              {collapsedLocations['roofbox'] ? (
                <div className="text-center py-2">
                  <p className="text-sm text-slate-500 font-medium">
                    {data.items.filter(i => i.location === 'roofbox').length} föremål
                  </p>
                </div>
              ) : (
                <>
                  {data.items.filter(i => i.location === 'roofbox').length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-4 italic mt-8">Ingen packning i takboxen</p>
                  ) : (
                    <ul className="space-y-2">
                      {data.items.filter(i => i.location === 'roofbox').map(item => (
                    <li key={item.id} className={`${glassPlate} group relative`}>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="overflow-hidden">
                          <p className="font-medium text-sm text-slate-700 truncate" title={item.name}>{item.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{item.weight} kg</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <LocationButtons currentLocation={item.location} onMove={(loc) => handleMoveItem(item.id, loc)} />
                          <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50/50 rounded-lg transition-colors" title="Ta bort föremål">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Caravan Column */}
          <div className={glassCard}>
            <div className={`${glassHeader} ${caravanOverweight || towingOverweight ? 'bg-red-50/50' : ''}`}>
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold flex items-center gap-2 text-emerald-900" title="Packning i husvagnen">
                  <Caravan className="w-5 h-5 text-emerald-600" /> Husvagn
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold px-2 py-1 rounded-lg border ${caravanOverweight || towingOverweight ? 'bg-red-100/80 text-red-700 border-red-200' : 'bg-white/60 text-emerald-800 border-white/50'}`} title="Aktuell vikt / Max tillåten vikt">
                    {caravanCurrentWeight} / {data.caravan.grossWeight || 0} kg
                  </span>
                  <button 
                    onClick={() => toggleLocationCollapse('caravan')}
                    className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded-lg transition-colors"
                    title={collapsedLocations['caravan'] ? 'Expandera' : 'Kollapsa'}
                  >
                    <svg className={`w-4 h-4 transition-transform ${collapsedLocations['caravan'] ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>
              {caravanOverweight && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-2 font-medium" title="Varning: Husvagnen är för tung!">
                  <AlertTriangle className="w-3 h-3" /> Överlast! Husvagnen väger för mycket.
                </p>
              )}
              {towingOverweight && !caravanOverweight && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-2 font-medium" title="Varning: Bilen får inte dra så här mycket!">
                  <AlertTriangle className="w-3 h-3" /> Överstiger bilens max släpvagnsvikt ({data.car.maxTowing}kg).
                </p>
              )}
              <ProgressBar segments={[
                { weight: data.caravan.curbWeight, pct: caravanCurbPct, color: 'bg-emerald-800', label: 'Tjänstevikt' },
                { weight: caravanItemsWeight, pct: caravanAddedPct, color: caravanOverweight || towingOverweight ? 'bg-red-500' : 'bg-emerald-500', label: 'Lastvikt' }
              ]} />
            </div>
            <div className={`p-4 flex-1 bg-white/20 ${collapsedLocations['caravan'] ? 'py-3' : 'overflow-y-auto min-h-[300px]'}`}>
              {collapsedLocations['caravan'] ? (
                <div className="text-center py-2">
                  <p className="text-sm text-slate-500 font-medium">
                    {data.items.filter(i => i.location === 'caravan').length} föremål
                  </p>
                </div>
              ) : (
                <>
                  {data.items.filter(i => i.location === 'caravan').length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-4 italic mt-8">Ingen packning i husvagnen</p>
                  ) : (
                    <ul className="space-y-2">
                      {data.items.filter(i => i.location === 'caravan').map(item => (
                    <li key={item.id} className={`${glassPlate} group relative`}>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="overflow-hidden">
                          <p className="font-medium text-sm text-slate-700 truncate" title={item.name}>{item.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{item.weight} kg</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <LocationButtons currentLocation={item.location} onMove={(loc) => handleMoveItem(item.id, loc)} />
                          <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50/50 rounded-lg transition-colors" title="Ta bort föremål">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Home Column */}
          <div className={glassCard}>
            <div className={`${glassHeader}`}>
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold flex items-center gap-2 text-slate-700" title="Kvar hemma">
                  <Home className="w-5 h-5 text-slate-500" /> Hemma
                </h3>
                <button 
                  onClick={() => toggleLocationCollapse('home')}
                  className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded-lg transition-colors"
                  title={collapsedLocations['home'] ? 'Expandera' : 'Kollapsa'}
                >
                  <svg className={`w-4 h-4 transition-transform ${collapsedLocations['home'] ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">Räknas inte med i tågvikten</p>
            </div>
            <div className={`p-4 flex-1 bg-white/20 ${collapsedLocations['home'] ? 'py-3' : 'overflow-y-auto min-h-[300px]'}`}>
              {collapsedLocations['home'] ? (
                <div className="text-center py-2">
                  <p className="text-sm text-slate-500 font-medium">
                    {passengers.filter(p => p.location === 'home').length} passagerare, {data.items.filter(i => i.location === 'home').length} föremål
                  </p>
                </div>
              ) : (
                <>
                  {/* Passengers at Home */}
                  {passengers.filter(p => p.location === 'home').length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">Passagerare</h4>
                      <ul className="space-y-2">
                        {passengers.filter(p => p.location === 'home').map(p => (
                          <li key={p.id} className={`${glassPlate} flex flex-col gap-1 py-2 px-3`}>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="overflow-hidden">
                                <p className="font-medium text-sm text-slate-700 truncate" title={p.name}>{p.name}</p>
                                <p className="text-xs text-slate-500">{p.weight} kg {p.isDriver && '(Förare)'}</p>
                              </div>
                            </div>
                            <PassengerLocationButtons currentLocation={p.location || 'car'} onMove={(loc) => handleUpdatePassenger(p.id, 'location', loc)} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">Packning</h4>
                  {data.items.filter(i => i.location === 'home').length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-4 italic mt-8">Inget kvar hemma</p>
                  ) : (
                    <ul className="space-y-2">
                      {data.items.filter(i => i.location === 'home').map(item => (
                    <li key={item.id} className={`${glassPlate} group relative`}>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="overflow-hidden">
                          <p className="font-medium text-sm text-slate-700 truncate" title={item.name}>{item.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{item.weight} kg</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <LocationButtons currentLocation={item.location} onMove={(loc) => handleMoveItem(item.id, loc)} />
                          <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50/50 rounded-lg transition-colors" title="Ta bort föremål">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>

        </section>
      </main>

      {/* Footer with version */}
      <footer className="max-w-6xl mx-auto px-4 md:px-8 text-center text-slate-500/70 text-sm mt-8 pb-8">
        <p title="Aktuell version av programmet">Version 8.0</p>
      </footer>
    </div>
  );
}

