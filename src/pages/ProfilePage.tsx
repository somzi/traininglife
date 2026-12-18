import { useState, useMemo } from 'react';
import { UserProfile, WeightEntry, ExerciseLogEntry, calculateTDEE, calculateMacros, calculateVolumeForRange } from '@/hooks/useAppData';
import { Scale, TrendingUp, RotateCcw, User, Flame, Dumbbell, Equal, LogOut, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface ProfilePageProps {
  userName: string;
  profile: UserProfile;
  weightHistory: WeightEntry[];
  exerciseLogs: ExerciseLogEntry[];
  onAddWeight: (weight: number) => void;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onLogout: () => void;
  onReset: () => void;
}

type Goal = 'fat_loss' | 'muscle_gain' | 'maintenance';

const goalConfig: Record<Goal, { label: string; icon: React.ComponentType<{ className?: string }>; desc: string }> = {
  fat_loss: { label: 'Cutting', icon: Flame, desc: 'TDEE − 500 kcal' },
  muscle_gain: { label: 'Bulking', icon: Dumbbell, desc: 'TDEE + 300 kcal' },
  maintenance: { label: 'Maintain', icon: Equal, desc: 'TDEE = target' },
};

function getWeekRange(weeksAgo: number) {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const startOfThisWeek = new Date(now);
  startOfThisWeek.setDate(now.getDate() - dayOfWeek - weeksAgo * 7);
  const endOfWeek = new Date(startOfThisWeek);
  endOfWeek.setDate(startOfThisWeek.getDate() + 6);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { start: fmt(startOfThisWeek), end: fmt(endOfWeek) };
}

const ProfilePage = ({ userName, profile, weightHistory, exerciseLogs, onAddWeight, onUpdateProfile, onLogout, onReset }: ProfilePageProps) => {
  const [newWeight, setNewWeight] = useState(profile.weight.toString());
  const macros = calculateMacros(profile);
  const tdee = calculateTDEE(profile);
  const displayName = userName.charAt(0).toUpperCase() + userName.slice(1);

  const { thisWeekVolume, lastWeekVolume, volumeChange } = useMemo(() => {
    const thisWeek = getWeekRange(0);
    const lastWeek = getWeekRange(1);
    const tw = calculateVolumeForRange(exerciseLogs, thisWeek.start, thisWeek.end);
    const lw = calculateVolumeForRange(exerciseLogs, lastWeek.start, lastWeek.end);
    const change = lw > 0 ? Math.round(((tw - lw) / lw) * 100) : 0;
    return { thisWeekVolume: tw, lastWeekVolume: lw, volumeChange: change };
  }, [exerciseLogs]);

  const handleLogWeight = () => {
    const w = parseFloat(newWeight);
    if (w > 0 && w < 300) {
      onAddWeight(w);
      setNewWeight(w.toString());
    }
  };

  const chartData = weightHistory.slice(-14).map(e => ({
    date: e.date.slice(5),
    weight: e.weight,
  }));

  return (
    <div className="px-5 pt-6 pb-24 safe-top animate-slide-up">
      <h1 className="font-display text-2xl font-bold mb-6">Profile</h1>

      {/* User Info */}
      <div className="glass-surface rounded-2xl p-5 mb-4 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <User className="w-7 h-7 text-primary" />
        </div>
        <div>
          <div className="font-display font-semibold text-lg">{displayName}</div>
          <div className="text-muted-foreground text-sm">{profile.gender === 'male' ? '♂' : '♀'} {profile.age}y · {profile.height}cm · {profile.weight}kg</div>
        </div>
      </div>

      {/* Goal Switcher */}
      <div className="glass-surface rounded-2xl p-5 mb-4">
        <h3 className="font-display font-semibold text-sm mb-3">Training Phase</h3>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(goalConfig) as Goal[]).map(g => {
            const { label, icon: Icon, desc } = goalConfig[g];
            const active = profile.goal === g;
            return (
              <button
                key={g}
                onClick={() => onUpdateProfile({ goal: g })}
                className={`haptic-press flex flex-col items-center p-3 rounded-xl transition-all ${
                  active ? 'bg-primary text-primary-foreground neon-glow' : 'bg-muted text-muted-foreground'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="font-display font-semibold text-xs">{label}</span>
                <span className={`text-[9px] mt-0.5 ${active ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-muted-foreground text-xs mb-1">Daily TDEE</div>
          <div className="font-display font-bold text-xl">{tdee} <span className="text-sm text-muted-foreground">kcal</span></div>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <div className="text-muted-foreground text-xs mb-1">Target Calories</div>
          <div className="font-display font-bold text-xl neon-text">{macros.calories} <span className="text-sm text-muted-foreground">kcal</span></div>
        </div>
      </div>

      {/* Weekly Volume */}
      <div className="glass-surface rounded-2xl p-5 mb-4">
        <h3 className="font-display font-semibold text-sm flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-primary" />
          Weekly Volume
        </h3>
        <div className="flex items-end gap-4">
          <div>
            <div className="font-display font-bold text-2xl neon-text">
              {thisWeekVolume > 0 ? `${(thisWeekVolume / 1000).toFixed(1)}k` : '0'}
              <span className="text-sm text-muted-foreground ml-1">kg</span>
            </div>
            <div className="text-muted-foreground text-xs mt-0.5">This week's total volume</div>
          </div>
          {lastWeekVolume > 0 && (
            <div className={`flex items-center gap-1 text-sm font-display font-semibold ${volumeChange >= 0 ? 'text-primary' : 'text-destructive'}`}>
              {volumeChange >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              {volumeChange >= 0 ? '+' : ''}{volumeChange}%
              <span className="text-muted-foreground text-xs font-normal ml-1">vs last week</span>
            </div>
          )}
        </div>
        {lastWeekVolume > 0 && (
          <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${Math.min(100, (thisWeekVolume / Math.max(lastWeekVolume, 1)) * 100)}%` }}
            />
          </div>
        )}
      </div>

      {/* Weight Tracker */}
      <div className="glass-surface rounded-2xl p-5 mb-4">
        <h3 className="font-display font-semibold text-sm flex items-center gap-2 mb-4">
          <Scale className="w-4 h-4 text-primary" />
          Weight Tracker
        </h3>
        <div className="flex gap-3 mb-4">
          <input
            type="number"
            value={newWeight}
            onChange={e => setNewWeight(e.target.value)}
            className="flex-1 h-12 rounded-xl bg-muted px-4 text-sm font-display font-semibold outline-hidden focus:ring-2 focus:ring-primary transition-all"
            placeholder="Weight (kg)"
          />
          <button
            onClick={handleLogWeight}
            className="haptic-press touch-target h-12 min-w-[60px] px-6 rounded-xl bg-primary text-primary-foreground font-display font-semibold text-sm"
          >
            Log
          </button>
        </div>

        {chartData.length > 1 ? (
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(0 0% 55%)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(0 0% 55%)' }} axisLine={false} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 7%)', border: '1px solid hsl(0 0% 15%)', borderRadius: '12px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="weight" stroke="hsl(73, 100%, 60%)" strokeWidth={2} dot={{ fill: 'hsl(73, 100%, 60%)', r: 4 }} activeDot={{ r: 6, fill: 'hsl(73, 100%, 60%)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
            <TrendingUp className="w-5 h-5 mr-2" />
            Log weight daily to see your progress
          </div>
        )}
      </div>

      {/* Logout */}
      <button
        onClick={onLogout}
        className="haptic-press touch-target w-full h-14 rounded-2xl bg-primary/10 text-primary font-display font-semibold flex items-center justify-center gap-2 mb-3"
      >
        <LogOut className="w-5 h-5" />
        Logout
      </button>

      {/* Reset */}
      <button
        onClick={onReset}
        className="haptic-press touch-target w-full h-14 rounded-2xl bg-destructive/10 text-destructive font-display font-semibold flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-5 h-5" />
        Reset All Data
      </button>
    </div>
  );
};

export default ProfilePage;
