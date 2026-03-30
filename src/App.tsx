/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Clock, 
  Tv, 
  User, 
  Settings, 
  History, 
  BarChart3, 
  Trash2, 
  ChevronRight,
  Play,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, startOfDay, isSameDay, parseISO, subDays } from 'date-fns';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn } from '@/src/lib/utils';
import { Kid, WatchSession, Category } from './types';

// Mock initial data
const INITIAL_KIDS: Kid[] = [
  { id: '1', name: 'Leo', avatar: '🦁', dailyLimitMinutes: 60 },
  { id: '2', name: 'Mia', avatar: '🐱', dailyLimitMinutes: 45 },
];

const INITIAL_SESSIONS: WatchSession[] = [
  { id: 's1', kidId: '1', title: 'Bluey', durationMinutes: 20, timestamp: new Date().toISOString(), category: 'Entertainment' },
  { id: 's2', kidId: '2', title: 'Numberblocks', durationMinutes: 15, timestamp: new Date().toISOString(), category: 'Educational' },
];

const CATEGORIES: Category[] = ['Educational', 'Entertainment', 'Gaming', 'Other'];

export default function App() {
  const [kids, setKids] = useState<Kid[]>(() => {
    const saved = localStorage.getItem('kids_tracker_kids');
    return saved ? JSON.parse(saved) : INITIAL_KIDS;
  });

  const [sessions, setSessions] = useState<WatchSession[]>(() => {
    const saved = localStorage.getItem('kids_tracker_sessions');
    return saved ? JSON.parse(saved) : INITIAL_SESSIONS;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'settings'>('dashboard');
  const [isAddKidOpen, setIsAddKidOpen] = useState(false);
  const [isAddSessionOpen, setIsAddSessionOpen] = useState(false);
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);

  // Form states
  const [newKid, setNewKid] = useState({ name: '', avatar: '👶', limit: 60 });
  const [newSession, setNewSession] = useState({ title: '', duration: 20, category: 'Entertainment' as Category });

  useEffect(() => {
    localStorage.setItem('kids_tracker_kids', JSON.stringify(kids));
  }, [kids]);

  useEffect(() => {
    localStorage.setItem('kids_tracker_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const addKid = () => {
    if (!newKid.name) return;
    const kid: Kid = {
      id: Math.random().toString(36).substr(2, 9),
      name: newKid.name,
      avatar: newKid.avatar,
      dailyLimitMinutes: newKid.limit,
    };
    setKids([...kids, kid]);
    setNewKid({ name: '', avatar: '👶', limit: 60 });
    setIsAddKidOpen(false);
  };

  const deleteKid = (id: string) => {
    setKids(kids.filter(k => k.id !== id));
    setSessions(sessions.filter(s => s.kidId !== id));
  };

  const addSession = () => {
    if (!selectedKidId || !newSession.title) return;
    const session: WatchSession = {
      id: Math.random().toString(36).substr(2, 9),
      kidId: selectedKidId,
      title: newSession.title,
      durationMinutes: Number(newSession.duration),
      timestamp: new Date().toISOString(),
      category: newSession.category,
    };
    setSessions([session, ...sessions]);
    setNewSession({ title: '', duration: 20, category: 'Entertainment' });
    setIsAddSessionOpen(false);
  };

  const getDailyTotal = (kidId: string) => {
    const today = startOfDay(new Date());
    return sessions
      .filter(s => s.kidId === kidId && isSameDay(parseISO(s.timestamp), today))
      .reduce((acc, s) => acc + s.durationMinutes, 0);
  };

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'EEE'),
        fullDate: startOfDay(date),
        total: 0
      };
    });

    return last7Days.map(day => {
      const total = sessions
        .filter(s => isSameDay(parseISO(s.timestamp), day.fullDate))
        .reduce((acc, s) => acc + s.durationMinutes, 0);
      return { ...day, total };
    });
  }, [sessions]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-indigo-600 flex items-center gap-2">
            <Tv className="w-6 h-6" />
            KidsWatch
          </h1>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-0.5">Screen Time Tracker</p>
        </div>
        <button 
          onClick={() => setIsAddKidOpen(true)}
          className="bg-indigo-50 text-indigo-600 p-2 rounded-full hover:bg-indigo-100 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-8">
        {activeTab === 'dashboard' && (
          <>
            {/* Summary Chart */}
            <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Weekly Activity</h2>
                  <p className="text-2xl font-bold">
                    {sessions.reduce((acc, s) => acc + s.durationMinutes, 0)} <span className="text-sm font-normal text-gray-400">min total</span>
                  </p>
                </div>
                <BarChart3 className="text-indigo-200 w-8 h-8" />
              </div>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: '#9CA3AF' }} 
                    />
                    <Tooltip 
                      cursor={{ fill: '#F3F4F6' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 6 ? '#4F46E5' : '#E0E7FF'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Kids List */}
            <section className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold">Profiles</h2>
                <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                  {kids.length} Active
                </span>
              </div>
              
              <div className="grid gap-4">
                {kids.map(kid => {
                  const todayTotal = getDailyTotal(kid.id);
                  const progress = Math.min((todayTotal / kid.dailyLimitMinutes) * 100, 100);
                  const isOverLimit = todayTotal > kid.dailyLimitMinutes;

                  return (
                    <motion.div 
                      layout
                      key={kid.id}
                      className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50 flex flex-col gap-4"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4 items-center">
                          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl shadow-inner">
                            {kid.avatar}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{kid.name}</h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {todayTotal} / {kid.dailyLimitMinutes} min today
                            </p>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedKidId(kid.id);
                            setIsAddSessionOpen(true);
                          }}
                          className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-2"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          Log
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          <span>Daily Progress</span>
                          <span className={isOverLimit ? "text-rose-500" : "text-indigo-500"}>
                            {Math.round(progress)}%
                          </span>
                        </div>
                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className={cn(
                              "h-full rounded-full transition-colors duration-500",
                              isOverLimit ? "bg-rose-500" : "bg-indigo-500"
                            )}
                          />
                        </div>
                        {isOverLimit && (
                          <p className="text-[10px] text-rose-500 font-bold flex items-center gap-1 animate-pulse">
                            <AlertCircle className="w-3 h-3" />
                            Daily limit exceeded
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activeTab === 'history' && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Recent Activity</h2>
            <div className="space-y-4">
              {sessions.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <History className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No watch sessions logged yet</p>
                </div>
              ) : (
                sessions.map((session, idx) => {
                  const kid = kids.find(k => k.id === session.kidId);
                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      key={session.id}
                      className="bg-white p-4 rounded-2xl border border-gray-50 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-xl">
                          {kid?.avatar || '👤'}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm">{session.title}</h4>
                          <p className="text-xs text-gray-400">
                            {kid?.name} • {format(parseISO(session.timestamp), 'h:mm a')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-indigo-600">+{session.durationMinutes}m</span>
                        <p className="text-[10px] text-gray-300 font-medium uppercase">{session.category}</p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Settings</h2>
            <div className="bg-white rounded-3xl border border-gray-50 overflow-hidden">
              {kids.map((kid, idx) => (
                <div key={kid.id} className={cn(
                  "p-4 flex items-center justify-between",
                  idx !== kids.length - 1 && "border-b border-gray-50"
                )}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{kid.avatar}</span>
                    <div>
                      <p className="font-bold text-sm">{kid.name}</p>
                      <p className="text-xs text-gray-400">Limit: {kid.dailyLimitMinutes}m</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteKid(kid.id)}
                    className="text-gray-300 hover:text-rose-500 p-2 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            
            <div className="p-6 bg-indigo-600 rounded-3xl text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="font-bold text-lg mb-1">Premium Features</h3>
                <p className="text-indigo-100 text-sm mb-4 opacity-80">Unlock detailed reports and remote blocking.</p>
                <button className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold">Upgrade Now</button>
              </div>
              <BarChart3 className="absolute -right-4 -bottom-4 w-32 h-32 text-indigo-500 opacity-20 rotate-12" />
            </div>
          </section>
        )}
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-gray-100 px-8 py-3 flex justify-between items-center z-20">
        <NavButton 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
          icon={<BarChart3 />} 
          label="Home" 
        />
        <NavButton 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')} 
          icon={<History />} 
          label="History" 
        />
        <NavButton 
          active={activeTab === 'settings'} 
          onClick={() => setActiveTab('settings')} 
          icon={<Settings />} 
          label="Settings" 
        />
      </nav>

      {/* Add Kid Modal */}
      <AnimatePresence>
        {isAddKidOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddKidOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="relative bg-white w-full max-w-md rounded-t-[40px] sm:rounded-[40px] p-8 space-y-6 shadow-2xl"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">New Profile</h2>
                <p className="text-gray-400 text-sm">Create a profile for your child to start tracking.</p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Name</label>
                    <input 
                      type="text" 
                      value={newKid.name}
                      onChange={e => setNewKid({...newKid, name: e.target.value})}
                      placeholder="e.g. Leo"
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    />
                  </div>
                  <div className="w-24 space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Avatar</label>
                    <input 
                      type="text" 
                      value={newKid.avatar}
                      onChange={e => setNewKid({...newKid, avatar: e.target.value})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 text-center text-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Daily Limit (Minutes)</label>
                  <input 
                    type="number" 
                    value={newKid.limit}
                    onChange={e => setNewKid({...newKid, limit: Number(e.target.value)})}
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  />
                </div>
              </div>

              <button 
                onClick={addKid}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
              >
                Create Profile
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Session Modal */}
      <AnimatePresence>
        {isAddSessionOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddSessionOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="relative bg-white w-full max-w-md rounded-t-[40px] sm:rounded-[40px] p-8 space-y-6 shadow-2xl"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Log Activity</h2>
                <p className="text-gray-400 text-sm">What did {kids.find(k => k.id === selectedKidId)?.name} watch?</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Title</label>
                  <input 
                    type="text" 
                    value={newSession.title}
                    onChange={e => setNewSession({...newSession, title: e.target.value})}
                    placeholder="e.g. Bluey, Minecraft, YouTube"
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Duration (Min)</label>
                    <input 
                      type="number" 
                      value={newSession.duration}
                      onChange={e => setNewSession({...newSession, duration: Number(e.target.value)})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Category</label>
                    <select 
                      value={newSession.category}
                      onChange={e => setNewSession({...newSession, category: e.target.value as Category})}
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <button 
                onClick={addSession}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
              >
                Log Session
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-300",
        active ? "text-indigo-600 scale-110" : "text-gray-300 hover:text-gray-400"
      )}
    >
      <div className={cn(
        "p-1 rounded-xl transition-all",
        active && "bg-indigo-50"
      )}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}
