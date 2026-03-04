import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuestions, deleteQuestion } from '../services/questionService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const QuestionList = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuestions = async () => {
    try {
      const data = await getQuestions();
      setQuestions(data);
    } catch {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleDelete = async (id, text) => {
    if (!window.confirm(`Delete question: "${text.substring(0, 60)}..."?`)) return;
    try {
      await deleteQuestion(id);
      toast.success('Question deleted');
      setQuestions((prev) => prev.filter((q) => q._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete question');
    }
  };

  if (loading) return <LoadingSpinner text="Loading questions..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">❓ Questions</h1>
        <Link
          to="/questions/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + Add Question
        </Link>
      </div>

      {questions.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">📭</p>
          <p className="text-lg">No questions yet.</p>
          <Link to="/questions/new" className="text-indigo-600 hover:underline mt-2 inline-block">
            Add the first question
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const isOwner = user?.admin || user?._id === q.author?._id;
            return (
              <div
                key={q._id}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800 mb-2">
                      <span className="text-indigo-600 font-bold mr-2">#{idx + 1}</span>
                      {q.text}
                    </p>

                    <div className="grid grid-cols-2 gap-1.5">
                      {q.options?.map((opt, i) => (
                        <div
                          key={i}
                          className={`text-xs px-2.5 py-1 rounded-md ${
                            i === q.correctAnswerIndex
                              ? 'bg-green-100 text-green-800 font-medium'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {String.fromCharCode(65 + i)}. {opt}
                          {i === q.correctAnswerIndex && ' ✓'}
                        </div>
                      ))}
                    </div>

                    {q.keywords?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {q.keywords.map((kw) => (
                          <span key={kw} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                            #{kw}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-gray-400 mt-2">By: {q.author?.username || 'Unknown'}</p>
                  </div>

                  {isOwner && (
                    <div className="flex gap-2">
                      <Link
                        to={`/questions/${q._id}/edit`}
                        className="text-xs bg-yellow-50 text-yellow-700 hover:bg-yellow-100 rounded-lg px-3 py-1.5 font-medium transition-colors"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(q._id, q.text)}
                        className="text-xs bg-red-50 text-red-600 hover:bg-red-100 rounded-lg px-3 py-1.5 font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuestionList;
