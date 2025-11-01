import { useAuth } from './contexts/AuthContext';
import AuthPage from './components/AuthPage';
import GamePage from './components/GamePage';
import TeacherDashboard from './components/TeacherDashboard';

function App() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthPage />;
  }

  if (profile.role === 'teacher') {
    return <TeacherDashboard />;
  }

  return <GamePage />;
}

export default App;
