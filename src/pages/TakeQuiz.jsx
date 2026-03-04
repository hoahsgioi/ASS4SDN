import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuiz } from '../services/quizService';
import LoadingSpinner from '../components/LoadingSpinner';

const QUIZ_TIME_SECONDS = 60 * 10; // 10 minutes default

const TakeQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({}); // { questionIndex: selectedOptionIndex }
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_TIME_SECONDS);
  const [currentQ, setCurrentQ] = useState(0);
  const timerRef = useRef(null);

  const submitQuiz = useCallback(
    (currentAnswers) => {
    if (!quiz || !quiz.questions) return;
      clearInterval(timerRef.current);

      let correct = 0;
      quiz.questions.forEach((q, idx) => {
        if (currentAnswers[idx] === q.correctAnswerIndex) correct++;
      });
      setScore(correct);
      setSubmitted(true);
    },
    [quiz]
  );

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const data = await getQuiz(id);
        console.log('Fetched quiz:', data);
        if (!data.questions || data.questions.length === 0) {
          toast.error('This quiz has no questions!');
          navigate(`/quizzes/${id}`);
          return;
        }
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

  // Countdown timer
  useEffect(() => {
    if (!quiz || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          toast.warn("Time's up! Submitting automatically.");
          setAnswers((a) => {
            submitQuiz(a);
            return a;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [quiz, submitted, submitQuiz]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleAnswer = (questionIdx, optionIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionIdx]: optionIdx }));
  };

  const handleSubmit = () => {
    const answered = Object.keys(answers).length;
    const total = quiz.questions.length;
    if (answered < total) {
      if (!window.confirm(`You have ${total - answered} unanswered question(s). Submit anyway?`)) return;
    }
    submitQuiz(answers);
  };

  if (loading) return <LoadingSpinner text="Loading quiz..." />;
  if (!quiz) return null;
 if (!quiz.questions || quiz.questions.length === 0) return null; 

  const total = quiz.questions.length;
  const percentage = submitted ? Math.round((score / total) * 100) : 0;

  // ─── Result screen ───────────────────────────────────
  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">
            {percentage >= 80 ? '🏆' : percentage >= 50 ? '👍' : '😔'}
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">Quiz Complete!</h1>
          <p className="text-gray-500 mb-6">{quiz.title}</p>

          <div className="flex items-center justify-center gap-8 mb-8">
            <div>
              <p className="text-4xl font-bold text-indigo-600">{score}/{total}</p>
              <p className="text-sm text-gray-400">Score</p>
            </div>
            <div>
              <p className={`text-4xl font-bold ${percentage >= 80 ? 'text-green-600' : percentage >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                {percentage}%
              </p>
              <p className="text-sm text-gray-400">Percentage</p>
            </div>
          </div>

          {/* Answer review */}
          <div className="text-left space-y-4 mb-6">
            {quiz.questions.map((q, idx) => {
              const selected = answers[idx];
              const isCorrect = selected === q.correctAnswerIndex;
              return (
                <div
                  key={q._id}
                  className={`rounded-xl p-4 border ${isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}
                >
                  <p className="text-sm font-medium text-gray-800 mb-2">
                    Q{idx + 1}. {q.text}
                  </p>
                  {q.options.map((opt, i) => (
                    <div
                      key={i}
                      className={`text-xs px-2.5 py-1 rounded-md mb-1 ${
                        i === q.correctAnswerIndex
                          ? 'bg-green-200 text-green-900 font-semibold'
                          : i === selected && !isCorrect
                          ? 'bg-red-200 text-red-900'
                          : 'bg-white text-gray-600'
                      }`}
                    >
                      {String.fromCharCode(65 + i)}. {opt}
                      {i === q.correctAnswerIndex && ' ✓'}
                      {i === selected && !isCorrect && ' ✗ (your answer)'}
                    </div>
                  ))}
                  {selected === undefined && (
                    <p className="text-xs text-gray-400 italic mt-1">Not answered</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
                setScore(null);
                setCurrentQ(0);
                setTimeLeft(QUIZ_TIME_SECONDS);
              }}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              Retry
            </button>
            <button
              onClick={() => navigate('/quizzes')}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors"
            >
              Back to Quizzes
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Quiz screen ─────────────────────────────────────
  const q = quiz.questions[currentQ];
  const answeredCount = Object.keys(answers).length;
  if (!q) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-800">{quiz.title}</h1>
          <p className="text-sm text-gray-500">
            Question {currentQ + 1} of {total}
          </p>
        </div>
        <div
          className={`text-lg font-bold px-4 py-2 rounded-xl ${
            timeLeft < 60 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-indigo-50 text-indigo-700'
          }`}
        >
          ⏱ {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-indigo-600 h-2 rounded-full transition-all"
          style={{ width: `${((currentQ + 1) / total) * 100}%` }}
        />
      </div>

      {/* Question card */}
      <div className="bg-white rounded-2xl shadow p-6 mb-5">
        <p className="text-lg font-semibold text-gray-800 mb-5">{q.text}</p>

        <div className="space-y-3">
          {q.options.map((opt, i) => {
            const selected = answers[currentQ] === i;
            return (
              <button
                key={i}
                onClick={() => handleAnswer(currentQ, i)}
                className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
                  selected
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:bg-indigo-50'
                }`}
              >
                <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCurrentQ((p) => Math.max(p - 1, 0))}
          disabled={currentQ === 0}
          className="px-5 py-2.5 rounded-lg bg-gray-100 text-gray-600 font-medium hover:bg-gray-200 disabled:opacity-40 transition-colors"
        >
          ← Prev
        </button>

        <div className="flex-1 text-center text-sm text-gray-500">
          {answeredCount}/{total} answered
        </div>

        {currentQ < total - 1 ? (
          <button
            onClick={() => setCurrentQ((p) => Math.min(p + 1, total - 1))}
            className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition-colors"
          >
            Submit ✓
          </button>
        )}
      </div>

      {/* Question dots */}
      <div className="flex flex-wrap gap-1.5 mt-5 justify-center">
        {quiz.questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentQ(i)}
            className={`w-7 h-7 rounded-full text-xs font-semibold transition-colors ${
              i === currentQ
                ? 'bg-indigo-600 text-white'
                : answers[i] !== undefined
                ? 'bg-green-400 text-white'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TakeQuiz;
