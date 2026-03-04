import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuizzes, deleteQuiz } from '../services/quizService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const QuizList = () => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuizzes = async () => {
    try {
      const data = await getQuizzes();
      setQuizzes(data);
    } catch {
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete quiz "${title}"?`)) return;
    try {
      await deleteQuiz(id);
      toast.success('Quiz deleted');
      setQuizzes((prev) => prev.filter((q) => q._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete quiz');
    }
  };

  if (loading) return <LoadingSpinner text="Loading quizzes..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📋 Quizzes</h1>
        {user?.admin && (
          <Link
            to="/quizzes/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Create Quiz
          </Link>
        )}
      </div>

      {quizzes.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">📭</p>
          <p className="text-lg">No quizzes yet.</p>
          {user?.admin && (
            <Link to="/quizzes/new" className="text-indigo-600 hover:underline mt-2 inline-block">
              Create the first quiz
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition-shadow flex flex-col"
            >
              <h2 className="font-bold text-lg text-gray-800 mb-1 truncate">{quiz.title}</h2>
              <p className="text-gray-500 text-sm mb-3 flex-1 line-clamp-2">
                {quiz.description || 'No description'}
              </p>
              <p className="text-xs text-gray-400 mb-4">
                {quiz.questions?.length || 0} question{quiz.questions?.length !== 1 ? 's' : ''}
              </p>

              <div className="flex gap-2 flex-wrap">
                <Link
                  to={`/quizzes/${quiz._id}`}
                  className="flex-1 text-center bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg py-1.5 text-sm font-medium transition-colors"
                >
                  View
                </Link>
                <Link
                  to={`/quizzes/${quiz._id}/take`}
                  className="flex-1 text-center bg-green-50 text-green-700 hover:bg-green-100 rounded-lg py-1.5 text-sm font-medium transition-colors"
                >
                  Take Quiz
                </Link>
                {user?.admin && (
                  <>
                    <Link
                      to={`/quizzes/${quiz._id}/edit`}
                      className="flex-1 text-center bg-yellow-50 text-yellow-700 hover:bg-yellow-100 rounded-lg py-1.5 text-sm font-medium transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(quiz._id, quiz.title)}
                      className="flex-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg py-1.5 text-sm font-medium transition-colors"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizList;
