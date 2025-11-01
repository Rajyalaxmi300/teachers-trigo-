import { useState, useEffect } from 'react';
import { ArrowLeft, Trophy, Target, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

type LeaderboardEntry = {
  id: string;
  username: string;
  score: number;
  tower_height: number;
  correct_answers: number;
  completed_at: string;
};

export default function Leaderboard({ onBack }: { onBack: () => void }) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('game_sessions')
        .select(`
          id,
          score,
          tower_height,
          correct_answers,
          completed_at,
          user_id,
          profiles!inner(username)
        `)
        .order('score', { ascending: false })
        .limit(50);

      if (error) throw error;

      const formatted = data.map((entry: any) => ({
        id: entry.id,
        username: entry.profiles.username,
        score: entry.score,
        tower_height: entry.tower_height,
        correct_answers: entry.correct_answers,
        completed_at: entry.completed_at,
      }));

      setEntries(formatted);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMedalColor = (index: number) => {
    if (index === 0) return 'from-yellow-400 to-amber-500';
    if (index === 1) return 'from-gray-300 to-gray-400';
    if (index === 2) return 'from-orange-400 to-orange-600';
    return 'from-blue-400 to-blue-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-lg transition-colors border border-white/20"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center gap-3">
              <Trophy className="w-10 h-10 text-amber-400" />
              Leaderboard
            </h1>
            <p className="text-blue-200 mt-2">Top players worldwide</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-white text-xl">
            Loading leaderboard...
          </div>
        ) : entries.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-12 text-center border border-white/20">
            <Trophy className="w-16 h-16 text-blue-300 mx-auto mb-4" />
            <p className="text-blue-200 text-xl">No games played yet. Be the first!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry, index) => (
              <div
                key={entry.id}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all"
              >
                <div className="flex items-center gap-6">
                  <div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${getMedalColor(
                      index
                    )} flex items-center justify-center flex-shrink-0 shadow-lg`}
                  >
                    <span className="text-white font-bold text-2xl">
                      {index < 3 ? (
                        <Trophy className="w-8 h-8" />
                      ) : (
                        `#${index + 1}`
                      )}
                    </span>
                  </div>

                  <div className="flex-1">
                    <h3 className="text-white font-bold text-xl mb-2">
                      {entry.username}
                    </h3>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2 text-blue-200">
                        <Target className="w-4 h-4" />
                        <span>{entry.score} pts</span>
                      </div>
                      <div className="flex items-center gap-2 text-blue-200">
                        <TrendingUp className="w-4 h-4" />
                        <span>{entry.tower_height} blocks</span>
                      </div>
                      <div className="flex items-center gap-2 text-green-300">
                        <span>✓ {entry.correct_answers} correct</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-3xl font-bold text-amber-400">
                      {entry.score}
                    </div>
                    <div className="text-blue-200 text-sm">points</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
