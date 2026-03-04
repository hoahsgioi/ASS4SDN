import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getQuizzes } from '../services/quizService';
import { getQuestions } from '../services/questionService';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ quizzes: 0, questions: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [quizzes, questions] = await Promise.all([getQuizzes(), getQuestions()]);
        setStats({ quizzes: quizzes.length, questions: questions.length });
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome back, <span className="text-indigo-600">{user?.username}</span>! 👋
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening in your QuizApp.</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex items-center gap-4">
          <div className="text-4xl">📋</div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Quizzes</p>
            <p className="text-3xl font-bold text-indigo-700">{stats.quizzes}</p>
          </div>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-2xl p-6 flex items-center gap-4">
          <div className="text-4xl">❓</div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Questions</p>
            <p className="text-3xl font-bold text-green-700">{stats.questions}</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <h2 className="text-xl font-semibold text-gray-700 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/quizzes"
          className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-indigo-300 transition-all text-center"
        >
          <div className="text-3xl mb-2">📚</div>
          <p className="font-semibold text-gray-700">Browse Quizzes</p>
          <p className="text-xs text-gray-400 mt-1">View and take quizzes</p>
        </Link>

        <Link
          to="/questions"
          className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-green-300 transition-all text-center"
        >
          <div className="text-3xl mb-2">✏️</div>
          <p className="font-semibold text-gray-700">My Questions</p>
          <p className="text-xs text-gray-400 mt-1">Manage your questions</p>
        </Link>

        {user?.admin && (
          <Link
            to="/quizzes/new"
            className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-yellow-300 transition-all text-center"
          >
            <div className="text-3xl mb-2">➕</div>
            <p className="font-semibold text-gray-700">Create Quiz</p>
            <p className="text-xs text-gray-400 mt-1">Admin only</p>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
