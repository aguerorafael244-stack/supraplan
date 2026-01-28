import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Plus, Trash2, Calendar, Zap, 
  CheckCircle2, Loader2, ArrowLeft, 
  History, LogOut, LayoutGrid, 
  Play, X, Clock, Trophy, Target, Activity, User as UserIcon, Camera, Edit2, Award, CalendarDays,
  Dumbbell, Save, ChevronRight, Eye, TrendingUp, Search as SearchIcon, ArrowUpRight, BarChart3, ArrowUp, ArrowDown, Minus
} from 'lucide-react';
import { WorkoutType, WorkoutSession, Exercise } from './types';
import { WORKOUT_OPTIONS, STORAGE_KEY_USERS } from './constants';
import { storageService } from './services/storageService';
import ExerciseCard from './components/ExerciseCard';
import ProgressChart from './components/ProgressChart';

type ViewState = 'login' | 'menu' | 'sheets-list' | 'edit' | 'history' | 'history-detail' | 'profile' | 'analytics';

interface AthleteProfile {
  name: string;
  photo: string | null;
  athleteId: string;
}

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  
  const [currentWorkoutType, setCurrentWorkoutType] = useState<WorkoutType | null>(null);
  const [savedSheets, setSavedSheets] = useState<WorkoutSession[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [view, setView] = useState<ViewState>('login');
  
  const [athleteName, setAthleteName] = useState('');
  const [athletePhoto, setAthletePhoto] = useState<string | null>(null);
  const [athleteId, setAthleteId] = useState('');
  const [selectedExerciseForAnalytics, setSelectedExerciseForAnalytics] = useState<string | null>(null);
  const [showCategoryStats, setShowCategoryStats] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateAthleteId = () => {
    return '#ATH-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const loadCategoryData = useCallback((userEmail: string, type: WorkoutType) => {
    const typeKey = type.replace(/\s+/g, '_');
    const sheets = storageService.getUserData<WorkoutSession[]>(userEmail, `sheets_${typeKey}`) || [];
    const hist = storageService.getUserData<WorkoutSession[]>(userEmail, `history_${typeKey}`) || [];
    setSavedSheets(sheets);
    setHistory(hist);
  }, []);

  useEffect(() => {
    const loggedUser = localStorage.getItem('supra_plan_logged_email');
    if (loggedUser) {
      const users = storageService.getGlobalData<Record<string, {password: string, name?: string}>>(STORAGE_KEY_USERS);
      if (users && users[loggedUser]) {
        setCurrentUser(loggedUser);
        setView('menu');
        const profile = storageService.getUserData<AthleteProfile>(loggedUser, 'athlete_profile');
        if (profile) {
          setAthleteName(profile.name);
          setAthletePhoto(profile.photo);
          setAthleteId(profile.athleteId || generateAthleteId());
        } else if (users[loggedUser].name) {
          const newId = generateAthleteId();
          setAthleteName(users[loggedUser].name || '');
          setAthleteId(newId);
          storageService.setUserData(loggedUser, 'athlete_profile', { name: users[loggedUser].name, photo: null, athleteId: newId });
        }
      }
    }
  }, []);

  useEffect(() => {
    if (currentUser && currentWorkoutType) {
      loadCategoryData(currentUser, currentWorkoutType);
      setSelectedExerciseForAnalytics(null);
    }
  }, [currentUser, currentWorkoutType, loadCategoryData, view]);

  const getFullHistory = useCallback((userEmail: string) => {
    let allHistory: WorkoutSession[] = [];
    WORKOUT_OPTIONS.forEach(opt => {
      const typeKey = opt.type.replace(/\s+/g, '_');
      const hist = storageService.getUserData<WorkoutSession[]>(userEmail, `history_${typeKey}`);
      if (hist) allHistory = [...allHistory, ...hist];
    });
    return allHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, []);

  const fullHistory = useMemo(() => currentUser ? getFullHistory(currentUser) : [], [currentUser, view]);

  const categoryExercises = useMemo(() => {
    const names = new Set<string>();
    history.forEach(session => {
      session.exercises.forEach(ex => {
        if (ex.name.trim()) names.add(ex.name.trim().toUpperCase());
      });
    });
    return Array.from(names).sort();
  }, [history]);

  const categoryProgressData = useMemo(() => {
    if (!selectedExerciseForAnalytics) return [];
    const data: { date: string, weight: number }[] = [];
    
    [...history].reverse().forEach(session => {
      const ex = session.exercises.find(e => e.name.trim().toUpperCase() === selectedExerciseForAnalytics);
      if (ex && ex.maxWeight > 0) {
        data.push({ 
          date: session.date.split(',')[0], 
          weight: ex.maxWeight 
        });
      }
    });
    return data.slice(-5);
  }, [selectedExerciseForAnalytics, history]);

  const performanceMetrics = useMemo(() => {
    if (categoryProgressData.length < 1) return null;
    const latest = categoryProgressData[categoryProgressData.length - 1];
    const previous = categoryProgressData[categoryProgressData.length - 2];
    const diff = previous ? latest.weight - previous.weight : 0;
    
    return {
      latestWeight: latest.weight,
      diff,
      isPositive: diff > 0,
      isNegative: diff < 0,
      isNeutral: diff === 0
    };
  }, [categoryProgressData]);

  const uniqueExercises = useMemo(() => {
    const names = new Set<string>();
    fullHistory.forEach(session => {
      session.exercises.forEach(ex => {
        if (ex.name.trim()) names.add(ex.name.trim().toUpperCase());
      });
    });
    return Array.from(names).sort();
  }, [fullHistory]);

  const exerciseProgressData = useMemo(() => {
    if (!selectedExerciseForAnalytics || view !== 'analytics') return [];
    const data: { date: string, weight: number }[] = [];
    
    [...fullHistory].reverse().forEach(session => {
      const ex = session.exercises.find(e => e.name.trim().toUpperCase() === selectedExerciseForAnalytics);
      if (ex && ex.maxWeight > 0) {
        data.push({ 
          date: session.date.split(',')[0], 
          weight: ex.maxWeight 
        });
      }
    });
    return data;
  }, [selectedExerciseForAnalytics, fullHistory, view]);

  const saveProfile = (name: string, photo: string | null, id: string) => {
    if (currentUser) {
      storageService.setUserData(currentUser, 'athlete_profile', { name, photo, athleteId: id });
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setAthletePhoto(base64);
        saveProfile(athleteName, base64, athleteId);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.toLowerCase().trim();
    const users = storageService.getGlobalData<Record<string, {password: string, name?: string}>>(STORAGE_KEY_USERS) || {};
    
    if (authMode === 'register') {
      if (users[normalizedEmail]) return alert("E-mail já cadastrado.");
      if (!registerName.trim()) return alert("Por favor, insira seu nome.");
      
      const newName = registerName.trim().toUpperCase();
      const newId = generateAthleteId();
      users[normalizedEmail] = { password, name: newName }; 
      storageService.setGlobalData(STORAGE_KEY_USERS, users);
      storageService.setUserData(normalizedEmail, 'athlete_profile', { name: newName, photo: null, athleteId: newId });
      
      setAuthMode('login');
      alert("Perfil forjado com sucesso! Faça seu login.");
    } else {
      const user = users[normalizedEmail];
      if (!user || user.password !== password) return alert("Credenciais inválidas.");
      localStorage.setItem('supra_plan_logged_email', normalizedEmail);
      setCurrentUser(normalizedEmail);
      setView('menu');
      const profile = storageService.getUserData<AthleteProfile>(normalizedEmail, 'athlete_profile');
      if (profile) {
        setAthleteName(profile.name);
        setAthletePhoto(profile.photo);
        setAthleteId(profile.athleteId || generateAthleteId());
      } else if (user.name) {
        const newId = generateAthleteId();
        setAthleteName(user.name);
        setAthleteId(newId);
        saveProfile(user.name, null, newId);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('supra_plan_logged_email');
    setCurrentUser(null);
    setView('login');
  };

  const handleSaveSheet = () => {
    if (!activeWorkout || !currentUser || !currentWorkoutType) return;
    if (activeWorkout.exercises.length === 0) return alert("Adicione pelo menos um exercício.");
    
    const typeKey = currentWorkoutType.replace(/\s+/g, '_');
    const updatedSheets = savedSheets.some(s => s.id === activeWorkout.id)
      ? savedSheets.map(s => s.id === activeWorkout.id ? activeWorkout : s)
      : [activeWorkout, ...savedSheets];
    
    storageService.setUserData(currentUser, `sheets_${typeKey}`, updatedSheets);
    setSavedSheets(updatedSheets);
    setView('sheets-list');
  };

  const handleDeleteSheet = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser || !currentWorkoutType) return;
    if (!confirm("Excluir este plano permanentemente?")) return;
    
    const typeKey = currentWorkoutType.replace(/\s+/g, '_');
    const updatedSheets = savedSheets.filter(s => s.id !== id);
    storageService.setUserData(currentUser, `sheets_${typeKey}`, updatedSheets);
    setSavedSheets(updatedSheets);
  };

  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser || !currentWorkoutType) return;
    if (!confirm("Excluir registro do histórico?")) return;
    
    const typeKey = currentWorkoutType.replace(/\s+/g, '_');
    const updatedHistory = history.filter(h => h.id !== id);
    storageService.setUserData(currentUser, `history_${typeKey}`, updatedHistory);
    setHistory(updatedHistory);
  };

  const handleFinishWorkout = async () => {
    if (!activeWorkout || activeWorkout.exercises.length === 0) return alert("Adicione exercícios à missão.");
    setIsProcessing(true);
    
    const completedSession: WorkoutSession = { 
      ...activeWorkout, 
      title: activeWorkout.title.trim() || 'TREINO CONCLUÍDO', 
      date: new Date().toLocaleString('pt-BR') 
    };

    const typeKey = currentWorkoutType!.replace(/\s+/g, '_');
    const newHistory = [completedSession, ...history];
    setHistory(newHistory);
    storageService.setUserData(currentUser!, `history_${typeKey}`, newHistory);
    
    const updatedSheets = savedSheets.filter(s => s.id !== activeWorkout.id);
    setSavedSheets(updatedSheets);
    storageService.setUserData(currentUser!, `sheets_${typeKey}`, updatedSheets);
    
    setIsProcessing(false);
    setView('history');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#080808]">
        <div className="w-full max-sm tech-card p-10 rounded-[2.5rem] border border-white/5 shadow-2xl animate-in fade-in zoom-in-95 duration-500">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-[#d4ff00] flex items-center justify-center rounded-2xl mb-6 shadow-[0_0_40px_rgba(212,255,0,0.15)]">
              <Zap className="text-black" size={32} fill="currentColor" />
            </div>
            <h1 className="text-4xl font-tech tracking-tighter uppercase text-white">SUPRA<span className="text-[#d4ff00]">PLAN</span></h1>
            <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.3em] mt-2 font-bold text-center">Protocolo de Performance v3.0</p>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'register' && (
              <input type="text" required value={registerName} onChange={(e) => setRegisterName(e.target.value)} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-5 text-white focus:border-[#d4ff00]/50 transition-all outline-none" placeholder="Nome do Atleta" />
            )}
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value.toLowerCase())} 
              className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-5 text-white focus:border-[#d4ff00]/50 transition-all outline-none lowercase" 
              placeholder="E-mail" 
            />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-5 text-white focus:border-[#d4ff00]/50 transition-all outline-none" placeholder="Senha" />
            <button type="submit" className="w-full bg-[#d4ff00] text-black font-tech font-black py-4 rounded-2xl uppercase text-xs hover:scale-[1.02] active:scale-95 transition-all shadow-xl">
              {authMode === 'login' ? 'Acessar Central' : 'Forjar Perfil'}
            </button>
          </form>
          <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="w-full mt-8 text-[9px] text-white/20 uppercase tracking-[0.2em] font-black hover:text-white transition-colors">
            {authMode === 'login' ? 'Novo Recruta? Registre-se' : 'Já é um Veterano? Entre'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white selection:bg-[#d4ff00] selection:text-black pb-10">
      <div className="max-w-2xl mx-auto px-6 py-10">
        <header className="mb-8 flex items-center justify-between bg-white/[0.02] border border-white/5 p-4 rounded-3xl">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setView('menu')}>
            <div className="w-10 h-10 bg-[#d4ff00] flex items-center justify-center rounded-xl group-hover:rotate-6 transition-transform">
              <Zap className="text-black" size={20} fill="currentColor" />
            </div>
            <h1 className="text-2xl font-tech uppercase tracking-tighter">SUPRA<span className="text-[#d4ff00]">PLAN</span></h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setView('analytics')} className={`p-2 rounded-xl transition-all ${view === 'analytics' ? 'text-[#d4ff00] bg-[#d4ff00]/10' : 'text-white/20 hover:text-white'}`}>
              <TrendingUp size={20} />
            </button>
            <button onClick={() => setView('profile')} className={`p-2 rounded-xl transition-all ${view === 'profile' ? 'text-[#d4ff00] bg-[#d4ff00]/10' : 'text-white/20 hover:text-white'}`}>
              <UserIcon size={20} />
            </button>
            <button onClick={handleLogout} className="p-2 text-white/10 hover:text-red-500 transition-colors">
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {view === 'menu' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-[11px] font-mono text-white/30 uppercase tracking-[0.4em] font-bold flex items-center gap-2">
                <LayoutGrid size={14} className="text-[#d4ff00]" /> Matriz de Operações
              </h2>
              <button onClick={() => setView('analytics')} className="text-[9px] font-mono text-[#d4ff00] uppercase tracking-widest font-black flex items-center gap-1 hover:opacity-70">
                Ver Evolução Geral <ArrowUpRight size={10} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {WORKOUT_OPTIONS.map((opt) => (
                <button key={opt.type} onClick={() => { setCurrentWorkoutType(opt.type); setView('sheets-list'); }} className="tech-card p-6 rounded-[2rem] flex flex-col items-center gap-5 active:scale-95 group relative overflow-hidden transition-all bg-white/[0.02] hover:border-[#d4ff00]/50">
                  <div className="absolute top-0 right-0 p-2 opacity-5"><Zap size={40} className="text-white/40" /></div>
                  <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-[#d4ff00] group-hover:bg-[#d4ff00]/5 transition-all">{opt.icon}</div>
                  <div className="text-center"><h3 className="font-tech uppercase text-sm tracking-tight text-white/80 group-hover:text-white transition-colors">{opt.label}</h3><p className="text-[8px] font-mono text-white/20 uppercase mt-1 tracking-widest">{opt.desc}</p></div>
                </button>
              ))}
            </div>
          </div>
        )}

        {view === 'analytics' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-6 duration-500 pb-12">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('menu')} className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors"><ArrowLeft size={18} /></button>
              <h2 className="text-3xl font-tech uppercase tracking-tighter">Análise Geral</h2>
            </div>

            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-[#d4ff00] transition-colors">
                <SearchIcon size={18} />
              </div>
              <select 
                value={selectedExerciseForAnalytics || ''} 
                onChange={(e) => setSelectedExerciseForAnalytics(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-white appearance-none focus:border-[#d4ff00]/30 outline-none font-tech uppercase text-sm tracking-tight"
              >
                <option value="" className="bg-[#080808]">TODOS OS MÓDULOS</option>
                {uniqueExercises.map(name => (
                  <option key={name} value={name} className="bg-[#080808]">{name}</option>
                ))}
              </select>
            </div>

            {selectedExerciseForAnalytics ? (
              <div className="space-y-6">
                <div className="tech-card bg-[#d4ff00]/[0.02] border border-[#d4ff00]/10 rounded-[2.5rem] p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <span className="text-[9px] font-mono text-[#d4ff00] uppercase tracking-[0.3em] font-black">Performance Over Time</span>
                      <h3 className="text-2xl font-tech uppercase text-white">{selectedExerciseForAnalytics}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest font-black">Personal Record</span>
                      <p className="text-3xl font-tech text-[#d4ff00] leading-none">
                        {Math.max(...exerciseProgressData.map(d => d.weight), 0)}<span className="text-xs ml-1 opacity-50">kg</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="h-64 w-full mt-4">
                    <ProgressChart data={exerciseProgressData} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-24 border border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center opacity-20 text-center px-10">
                <TrendingUp size={40} className="mb-4" />
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] max-w-[200px]">Escolha um módulo para visualizar sua curva de evolução</p>
              </div>
            )}
          </div>
        )}

        {view === 'sheets-list' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-6 duration-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => setView('menu')} className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors"><ArrowLeft size={18} /></button>
                <h2 className="text-3xl font-tech uppercase tracking-tighter">{currentWorkoutType}</h2>
              </div>
              <button onClick={() => setView('history')} className="flex flex-col items-center p-2 text-white/30 hover:text-[#d4ff00] transition-all"><History size={24} /><span className="text-[7px] uppercase font-black mt-1">Histórico</span></button>
            </div>

            <div className="space-y-4">
              <div className="px-2 flex items-center justify-between">
                <h3 className="text-[10px] font-mono text-white/20 uppercase tracking-[0.3em] font-black">Planos de Cargas Salvos</h3>
                <span className="text-[8px] font-mono text-white/10 uppercase font-black">{savedSheets.length} SLOT(S)</span>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                {savedSheets.length > 0 ? (
                  savedSheets.map((sheet) => (
                    <button key={sheet.id} onClick={() => { setActiveWorkout(sheet); setView('edit'); }} className="tech-card p-5 rounded-3xl flex items-center justify-between group hover:border-[#d4ff00]/30 transition-all active:scale-[0.99] text-left">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-[#d4ff00] group-hover:bg-[#d4ff00]/10 transition-all"><Dumbbell size={18} /></div>
                        <div>
                          <h4 className="font-tech uppercase text-sm tracking-tight text-white group-hover:text-[#d4ff00] transition-colors">{sheet.title}</h4>
                          <p className="text-[9px] font-mono text-white/20 uppercase tracking-widest">{sheet.exercises.length} Módulos de Exercício</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span onClick={(e) => handleDeleteSheet(sheet.id, e)} className="p-2 text-white/5 hover:text-red-500 transition-colors"><Trash2 size={16} /></span>
                        <ChevronRight className="text-white/10 group-hover:text-[#d4ff00] transition-colors" size={20} />
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="py-12 border border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center opacity-20">
                    <Activity size={24} className="mb-3" />
                    <span className="text-[9px] font-mono uppercase tracking-[0.2em]">Nenhum plano forjado nesta categoria</span>
                  </div>
                )}
              </div>

              <button onClick={() => { setActiveWorkout({ id: crypto.randomUUID(), title: '', date: '', type: currentWorkoutType!, exercises: [] }); setView('edit'); }} className="w-full py-8 border border-dashed border-[#d4ff00]/20 bg-[#d4ff00]/5 text-[#d4ff00] rounded-[2.5rem] flex flex-col items-center justify-center gap-3 hover:bg-[#d4ff00]/10 transition-all active:scale-[0.98] group mt-4">
                <div className="w-10 h-10 rounded-full bg-[#d4ff00]/10 flex items-center justify-center group-hover:scale-110 transition-transform"><Plus size={24} /></div>
                <span className="font-tech uppercase tracking-[0.2em] text-[10px]">Novo Plano de Cargas</span>
              </button>
            </div>

            <div className="tech-card bg-[#d4ff00]/[0.02] border border-[#d4ff00]/10 rounded-[2rem] overflow-hidden">
              <button 
                onClick={() => setShowCategoryStats(!showCategoryStats)} 
                className="w-full p-6 flex items-center justify-between hover:bg-[#d4ff00]/[0.01] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#d4ff00]/10 flex items-center justify-center text-[#d4ff00]">
                    <BarChart3 size={18} />
                  </div>
                  <div className="text-left">
                    <h3 className="text-[11px] font-tech uppercase text-white tracking-widest leading-none mb-1">Métricas da Categoria</h3>
                    <p className="text-[8px] font-mono text-[#d4ff00]/60 uppercase tracking-widest font-black">Análise da Última Janela (Last 5)</p>
                  </div>
                </div>
                {showCategoryStats ? <ChevronRight className="rotate-90 text-white/20" size={16} /> : <ChevronRight className="text-white/20" size={16} />}
              </button>

              {showCategoryStats && (
                <div className="px-6 pb-6 pt-2 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="relative">
                    <select 
                      value={selectedExerciseForAnalytics || ''} 
                      onChange={(e) => setSelectedExerciseForAnalytics(e.target.value)}
                      className="w-full bg-black/40 border border-white/5 rounded-xl py-3.5 px-4 text-white appearance-none outline-none font-tech uppercase text-[10px] tracking-widest"
                    >
                      <option value="">FILTRAR MÓDULO DE PERFORMANCE</option>
                      {categoryExercises.map(name => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-20"><SearchIcon size={12} /></div>
                  </div>

                  {selectedExerciseForAnalytics && performanceMetrics ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col gap-1">
                          <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest font-black">Carga Atual</span>
                          <span className="text-xl font-tech text-white">{performanceMetrics.latestWeight}kg</span>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col gap-1">
                          <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest font-black">Performance Delta</span>
                          <div className="flex items-center gap-2">
                             <span className={`text-xl font-tech ${performanceMetrics.isPositive ? 'text-[#d4ff00]' : performanceMetrics.isNegative ? 'text-red-500' : 'text-white/40'}`}>
                              {performanceMetrics.diff > 0 ? '+' : ''}{performanceMetrics.diff}kg
                             </span>
                             {performanceMetrics.isPositive && <ArrowUp size={14} className="text-[#d4ff00]" />}
                             {performanceMetrics.isNegative && <ArrowDown size={14} className="text-red-500" />}
                             {performanceMetrics.isNeutral && <Minus size={14} className="text-white/40" />}
                          </div>
                        </div>
                      </div>
                      
                      <div className="h-44 w-full mt-2">
                        <ProgressChart data={categoryProgressData} />
                        <div className="mt-2 text-center">
                          <p className="text-[7px] font-mono text-white/10 uppercase tracking-[0.4em] font-black">Visualização Baseada nos Últimos 5 Treinos</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-10 text-center border border-dashed border-white/5 rounded-2xl opacity-10">
                      <TrendingUp size={24} className="mx-auto mb-2" />
                      <p className="text-[9px] font-mono uppercase tracking-widest">Aguardando seleção de módulo</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'history' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-6 duration-500">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('sheets-list')} className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors"><ArrowLeft size={18} /></button>
              <h2 className="text-3xl font-tech uppercase tracking-tighter">Histórico: {currentWorkoutType}</h2>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {history.length > 0 ? (
                history.map((item) => (
                  <button key={item.id} onClick={() => { setActiveWorkout(item); setView('history-detail'); }} className="tech-card p-5 rounded-3xl flex items-center justify-between group hover:border-[#d4ff00]/30 transition-all active:scale-[0.99] text-left">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-blue-400 group-hover:bg-blue-400/10 transition-all"><History size={18} /></div>
                      <div>
                        <h4 className="font-tech uppercase text-sm tracking-tight text-white group-hover:text-blue-400 transition-colors">{item.title}</h4>
                        <p className="text-[9px] font-mono text-white/20 uppercase tracking-widest">{item.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span onClick={(e) => handleDeleteHistory(item.id, e)} className="p-2 text-white/5 hover:text-red-500 transition-colors"><Trash2 size={16} /></span>
                      <Eye className="text-white/10 group-hover:text-blue-400 transition-colors" size={20} />
                    </div>
                  </button>
                ))
              ) : (
                <div className="py-20 border border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center opacity-20">
                  <Activity size={32} className="mb-4" />
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em]">Nenhum registro de conclusão encontrado</span>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'history-detail' && activeWorkout && (
          <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="flex items-center gap-4">
              <button onClick={() => setView('history')} className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors"><ArrowLeft size={18} /></button>
              <div>
                <h2 className="text-3xl font-tech uppercase tracking-tighter leading-none">{activeWorkout.title}</h2>
                <span className="text-[10px] font-mono text-white/20 uppercase tracking-widest">{activeWorkout.date} • MODO LEITURA</span>
              </div>
            </div>

            <div className="space-y-4">
              {activeWorkout.exercises.map((ex, idx) => (
                <ExerciseCard key={ex.id} index={idx} exercise={ex} workoutType={activeWorkout.type} workoutTitle={activeWorkout.title} readOnly={true} />
              ))}
            </div>
            <button onClick={() => setView('history')} className="w-full py-5 border border-white/10 text-white/40 hover:text-white rounded-3xl font-tech uppercase tracking-[0.2em] text-[10px] hover:bg-white/5 transition-all">Voltar ao Histórico</button>
          </div>
        )}
        
        {view === 'profile' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-6 duration-500 pb-12">
            <div className="flex items-center gap-4 mb-4">
              <button onClick={() => setView('menu')} className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors"><ArrowLeft size={18} /></button>
              <h2 className="text-3xl font-tech uppercase tracking-tighter">Perfil do Atleta</h2>
            </div>

            <div className="space-y-6">
              <div className="tech-card bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-[0.02]"><Zap size={160} className="text-white" /></div>
                <div className="flex flex-col items-center text-center space-y-6 relative z-10">
                  <div className="relative group">
                    <div className="w-32 h-32 bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center rounded-[2.5rem] overflow-hidden shadow-2xl transition-all group-hover:border-[#d4ff00]/50">
                      {athletePhoto ? <img src={athletePhoto} className="w-full h-full object-cover" /> : <UserIcon size={48} className="text-white/10" />}
                      <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-[2.5rem]"><Camera size={24} className="text-[#d4ff00]" /></button>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </div>
                  <div className="w-full max-w-xs">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <input type="text" value={athleteName} onChange={(e) => { const val = e.target.value.toUpperCase(); setAthleteName(val); saveProfile(val, athletePhoto, athleteId); }} className="bg-transparent text-center text-3xl font-tech uppercase text-white outline-none w-full placeholder:text-white/5" placeholder="NOME DO ATLETA" />
                      <Edit2 size={14} className="text-[#d4ff00]/40" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-mono uppercase text-[#d4ff00] tracking-[0.2em] font-black">{athleteId}</p>
                      <p className="text-[8px] font-mono uppercase text-white/20 tracking-[0.2em] font-bold">{currentUser}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="tech-card bg-white/[0.01] border border-white/5 rounded-[2.5rem] p-8 space-y-8">
                <div className="flex items-center gap-3 border-b border-white/5 pb-6"><Award className="text-[#d4ff00]" size={20} /><h4 className="text-[12px] font-tech text-white uppercase tracking-[0.3em]">Legado de Atleta</h4></div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col items-center text-center group hover:border-[#d4ff00]/20 transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-[#d4ff00]/5 flex items-center justify-center text-[#d4ff00] mb-4 group-hover:scale-110 transition-transform"><Dumbbell size={24} /></div>
                    <span className="text-4xl font-tech text-white leading-none">{fullHistory.length}</span>
                    <p className="text-[9px] font-mono uppercase text-white/20 tracking-widest mt-2 font-black">Missões Totais</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col items-center text-center group hover:border-[#d4ff00]/20 transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/5 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform"><CalendarDays size={24} /></div>
                    <span className="text-4xl font-tech text-white leading-none">{Array.from(new Set(fullHistory.map(h => h.date.split(',')[0]))).length}</span>
                    <p className="text-[9px] font-mono uppercase text-white/20 tracking-widest mt-2 font-black">Dias de Treino</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {view === 'edit' && activeWorkout && (
          <div className="space-y-6 pb-40 animate-in fade-in duration-500">
            <div className="flex items-center gap-4"><button onClick={() => setView('sheets-list')} className="p-2 bg-white/5 rounded-xl text-white/40"><ArrowLeft size={18} /></button><input type="text" value={activeWorkout.title} onChange={(e) => setActiveWorkout({...activeWorkout, title: e.target.value.toUpperCase()})} className="bg-transparent text-3xl font-tech uppercase outline-none focus:text-[#d4ff00] w-full tracking-tighter placeholder:text-white/10" placeholder="Título da Missão..." autoFocus /></div>
            <div className="space-y-4">
              {activeWorkout.exercises.map((ex, idx) => (
                <ExerciseCard key={ex.id} index={idx} exercise={ex} workoutType={activeWorkout.type} workoutTitle={activeWorkout.title} onUpdate={(id, up) => setActiveWorkout({...activeWorkout, exercises: activeWorkout.exercises.map(e => e.id === id ? {...e, ...up} : e)})} onDelete={(id) => setActiveWorkout({...activeWorkout, exercises: activeWorkout.exercises.filter(e => e.id !== id)})} />
              ))}
              <button onClick={() => setActiveWorkout({...activeWorkout, exercises: [...activeWorkout.exercises, { id: crypto.randomUUID(), name: '', maxWeight: 0, totalSets: 3, targetReps: 12 }]})} className="w-full py-6 border border-dashed border-white/10 text-white/20 rounded-2xl flex items-center justify-center gap-3 uppercase font-tech text-[10px] hover:text-[#d4ff00] hover:border-[#d4ff00]/30 transition-all"><Plus size={16} /> Inserir Novo Módulo</button>
            </div>
            
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#080808] via-[#080808] to-transparent z-50">
              <div className="max-w-2xl mx-auto space-y-3">
                <button onClick={handleSaveSheet} className="w-full py-4 bg-white/5 border border-white/10 text-white/60 hover:text-white rounded-2xl flex items-center justify-center gap-2 font-tech uppercase text-[10px] tracking-widest transition-all">
                  <Save size={18} /> Salvar como Plano
                </button>
                <button onClick={handleFinishWorkout} disabled={isProcessing} className="w-full bg-[#d4ff00] text-black font-tech font-black py-5 rounded-2xl flex items-center justify-center gap-2 shadow-[0_15px_40px_rgba(212,255,0,0.2)] text-[11px] uppercase active:scale-95 transition-all">
                  {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />} Finalizar Protocolo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;