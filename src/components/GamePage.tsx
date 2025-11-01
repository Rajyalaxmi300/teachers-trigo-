import { useState, useEffect } from 'react';
import { Trophy, LogOut, Heart, Zap, Target } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Leaderboard from './Leaderboard';

type Question = {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  points: number;
};

export default function GamePage() {
  const { signOut, profile } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [towerHeight, setTowerHeight] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    const [defaultQ, teacherQ] = await Promise.all([
      supabase.from('default_questions').select('*'),
      supabase.from('teacher_questions').select('*').eq('is_active', true),
    ]);

    const allQuestions = [
      ...(defaultQ.data || []),
      ...(teacherQ.data || []),
    ];

    const shuffled = allQuestions.sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
  };

  const handleAnswer = async (answer: string) => {
    if (showFeedback) return;

    const currentQuestion = questions[currentQuestionIndex];
    const correct = answer === currentQuestion.correct_answer;

    setSelectedAnswer(answer);
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      setScore((prev) => prev + currentQuestion.points);
      setTowerHeight((prev) => prev + 1);
      setCorrectAnswers((prev) => prev + 1);
      setStreak((prev) => prev + 1);
    } else {
      setLives((prev) => prev - 1);
      setWrongAnswers((prev) => prev + 1);
      setStreak(0);

      if (lives - 1 === 0) {
        await endGame();
        return;
      }
    }

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
      } else {
        endGame();
      }
    }, 1500);
  };

  const endGame = async () => {
    setGameOver(true);

    try {
      await supabase.from('game_sessions').insert({
        user_id: profile!.id,
        score,
        tower_height: towerHeight,
        questions_answered: currentQuestionIndex + 1,
        correct_answers: correctAnswers,
        wrong_answers: wrongAnswers,
        lives_remaining: lives,
        streak: streak,
      });
    } catch (error) {
      console.error('Error saving game session:', error);
    }
  };

  const restartGame = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setLives(3);
    setTowerHeight(0);
    setCorrectAnswers(0);
    setWrongAnswers(0);
    setStreak(0);
    setGameOver(false);
    setSelectedAnswer(null);
    setShowFeedback(false);
    loadQuestions();
  };

  if (showLeaderboard) {
    return <Leaderboard onBack={() => setShowLeaderboard(false)} />;
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-2xl">Loading questions...</div>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 max-w-2xl w-full border border-white/20">
          <h1 className="text-5xl font-bold text-white text-center mb-4">Game Over!</h1>
          <p className="text-blue-200 text-center text-xl mb-8">
            {lives === 0 ? 'You ran out of lives!' : 'You completed all questions!'}
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white/10 rounded-xl p-6 text-center">
              <Target className="w-8 h-8 text-amber-400 mx-auto mb-2" />
              <div className="text-4xl font-bold text-white mb-1">{score}</div>
              <div className="text-blue-200">Final Score</div>
            </div>
            <div className="bg-white/10 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-white mb-1">{towerHeight}</div>
              <div className="text-blue-200">Tower Height</div>
            </div>
            <div className="bg-white/10 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-green-400 mb-1">{correctAnswers}</div>
              <div className="text-blue-200">Correct</div>
            </div>
            <div className="bg-white/10 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-red-400 mb-1">{wrongAnswers}</div>
              <div className="text-blue-200">Wrong</div>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={restartGame}
              className="flex-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all"
            >
              Play Again
            </button>
            <button
              onClick={() => setShowLeaderboard(true)}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-3 rounded-xl transition-colors border border-white/20 flex items-center justify-center gap-2"
            >
              <Trophy className="w-5 h-5" />
              Leaderboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const options = [
    { key: 'A', value: currentQuestion.option_a },
    { key: 'B', value: currentQuestion.option_b },
    { key: 'C', value: currentQuestion.option_c },
    { key: 'D', value: currentQuestion.option_d },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-white">Trigno Tower</h1>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Target className="w-6 h-6 text-amber-400" />
              <span className="text-white font-bold text-lg">{score}</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-green-400" />
              <span className="text-white font-bold text-lg">{streak}</span>
            </div>
            <div className="flex items-center gap-2">
              {[...Array(3)].map((_, i) => (
                <Heart
                  key={i}
                  className={`w-6 h-6 ${i < lives ? 'text-red-500 fill-red-500' : 'text-gray-500'}`}
                />
              ))}
            </div>
            <button
              onClick={() => setShowLeaderboard(true)}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors border border-white/20"
            >
              <Trophy className="w-5 h-5" />
              Leaderboard
            </button>
            <button
              onClick={() => signOut()}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors border border-white/20"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 mb-4">
              <div className="flex items-center justify-between mb-6">
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    currentQuestion.difficulty === 'EASY'
                      ? 'bg-green-500/20 text-green-300'
                      : currentQuestion.difficulty === 'MEDIUM'
                      ? 'bg-yellow-500/20 text-yellow-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {currentQuestion.difficulty}
                </span>
                <span className="text-amber-400 font-bold text-lg">
                  +{currentQuestion.points} pts
                </span>
              </div>

              <h2 className="text-3xl font-bold text-white mb-8">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {options.map((option) => {
                  const isSelected = selectedAnswer === option.key;
                  const isCorrectAnswer = currentQuestion.correct_answer === option.key;

                  let buttonClass = 'bg-white/10 hover:bg-white/20 border-white/20';

                  if (showFeedback) {
                    if (isCorrectAnswer) {
                      buttonClass = 'bg-green-500/30 border-green-500 ring-2 ring-green-500';
                    } else if (isSelected && !isCorrect) {
                      buttonClass = 'bg-red-500/30 border-red-500 ring-2 ring-red-500';
                    }
                  } else if (isSelected) {
                    buttonClass = 'bg-white/30 border-white';
                  }

                  return (
                    <button
                      key={option.key}
                      onClick={() => handleAnswer(option.key)}
                      disabled={showFeedback}
                      className={`w-full text-left p-5 rounded-xl border-2 transition-all ${buttonClass} disabled:cursor-not-allowed`}
                    >
                      <span className="text-white font-semibold text-lg">
                        {option.key}. {option.value}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h3 className="text-white font-bold text-xl mb-4">Game Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-400">{currentQuestionIndex + 1}</div>
                  <div className="text-blue-200 text-sm">Questions</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-400">{correctAnswers}</div>
                  <div className="text-blue-200 text-sm">Correct</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-400">{wrongAnswers}/3</div>
                  <div className="text-blue-200 text-sm">Wrong</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-400">{streak}</div>
                  <div className="text-blue-200 text-sm">Streak</div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 h-full flex flex-col items-center justify-end">
              <h3 className="text-white font-bold text-2xl mb-8">Your Tower</h3>

              <div className="flex flex-col-reverse items-center gap-2 mb-8">
                {towerHeight === 0 ? (
                  <div className="text-blue-200 text-center py-12">
                    Start building your tower!
                  </div>
                ) : (
                  [...Array(Math.min(towerHeight, 15))].map((_, i) => (
                    <div
                      key={i}
                      className="w-48 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg shadow-lg animate-fadeIn flex items-center justify-center"
                      style={{
                        animationDelay: `${i * 50}ms`,
                        width: `${180 + (i % 3) * 20}px`,
                      }}
                    >
                      <span className="text-white font-bold text-sm">Block {i + 1}</span>
                    </div>
                  ))
                )}
              </div>

              {towerHeight > 0 && (
                <div className="w-64 h-2 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
