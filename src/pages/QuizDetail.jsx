import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuiz, deleteQuiz } from '../services/quizService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const QuizDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const data = await getQuiz(id);
        setQuiz(data);
      } catch {
        toast.error('Quiz not found');
        navigate('/quizzes');
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!window.confirm(`Delete quiz "${quiz.title}"?`)) return;
    try {
      await deleteQuiz(id);
      toast.success('Quiz deleted');
      navigate('/quizzes');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete quiz');
    }
  };

  if (loading) return <LoadingSpinner text="Loading quiz..." />;
  if (!quiz) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">{quiz.title}</h1>
            <p className="text-gray-500">{quiz.description || 'No description provided.'}</p>
            <p className="text-sm text-gray-400 mt-2">
              {quiz.questions?.length || 0} question{quiz.questions?.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Link
              to={`/quizzes/${id}/take`}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              ▶ Take Quiz
            </Link>
            {user?.admin && (
              <>
                <Link
                  to={`/quizzes/${id}/edit`}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Questions list */}
      <h2 className="text-xl font-semibold text-gray-700 mb-4">Questions</h2>
      {!quiz.questions || quiz.questions.length === 0 ? (
        <div className="text-center py-12 text-gray-400 bg-white rounded-2xl">
          <p className="text-4xl mb-3">❓</p>
          <p>No questions in this quiz yet.</p>
          <Link to="/questions/new" className="text-indigo-600 hover:underline mt-2 inline-block text-sm">
            Add a question
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {quiz.questions.map((q, idx) => (
            <div key={q._id} className="bg-white border border-gray-200 rounded-xl p-5">
              <p className="font-medium text-gray-800 mb-3">
                <span className="text-indigo-600 font-bold mr-2">Q{idx + 1}.</span>
                {q.text}
              </p>
              <ul className="space-y-1.5">
                {q.options?.map((opt, i) => (
                  <li
                    key={i}
                    className={`text-sm px-3 py-1.5 rounded-lg ${
                      i === q.correctAnswerIndex
                        ? 'bg-green-100 text-green-800 font-medium'
                        : 'bg-gray-50 text-gray-600'
                    }`}
                  >
                    {String.fromCharCode(65 + i)}. {opt}{' '}
                    {i === q.correctAnswerIndex && (
                      <span className="text-green-600"> ✓ Correct</span>
                    )}
                  </li>
                ))}
              </ul>
              {q.author && (
                <p className="text-xs text-gray-400 mt-2">
                  By: {q.author.username}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Link to="/quizzes" className="text-indigo-600 hover:underline text-sm">
          ← Back to Quizzes
        </Link>
      </div>
    </div>
  );
};

export default QuizDetail;
