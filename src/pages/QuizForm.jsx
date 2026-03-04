import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuiz, createQuiz, updateQuiz } from '../services/quizService';
import { getQuestions } from '../services/questionService';
import LoadingSpinner from '../components/LoadingSpinner';

const QuizForm = () => {
  const { id } = useParams(); // undefined when creating
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loadingData, setLoadingData] = useState(isEdit);
  const [allQuestions, setAllQuestions] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { title: '', description: '', selectedQuestions: [] },
  });

  // Load quiz data for edit mode + all available questions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [questions, quiz] = await Promise.all([
          getQuestions(),
          isEdit ? getQuiz(id) : Promise.resolve(null),
        ]);
        setAllQuestions(questions);
        if (quiz) {
          reset({
            title: quiz.title,
            description: quiz.description || '',
            selectedQuestions: quiz.questions?.map((q) => q._id) || [],
          });
        }
      } catch {
        toast.error('Failed to load data');
        navigate('/quizzes');
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, [id, isEdit, navigate, reset]);

  const onSubmit = async ({ title, description, selectedQuestions }) => {
    const payload = {
      title,
      description,
      questions: selectedQuestions || [],
    };
    try {
      if (isEdit) {
        await updateQuiz(id, payload);
        toast.success('Quiz updated!');
        navigate(`/quizzes/${id}`);
      } else {
        const created = await createQuiz(payload);
        toast.success('Quiz created!');
        navigate(`/quizzes/${created._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save quiz');
    }
  };

  if (loadingData) return <LoadingSpinner text="Loading..." />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEdit ? '✏️ Edit Quiz' : '➕ Create New Quiz'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow p-6 space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('title', { required: 'Title is required' })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Enter quiz title"
          />
          {errors.title && (
            <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            placeholder="Optional description"
          />
        </div>

        {/* Questions selection */}
        {allQuestions.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assign Questions (optional)
            </label>
            <div className="border border-gray-200 rounded-lg max-h-56 overflow-y-auto divide-y divide-gray-100">
              {allQuestions.map((q) => (
                <label key={q._id} className="flex items-start gap-3 px-3 py-2.5 hover:bg-gray-50 cursor-pointer">
                  <input
                    type="checkbox"
                    value={q._id}
                    {...register('selectedQuestions')}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <span className="text-sm text-gray-700 line-clamp-1">{q.text}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Quiz' : 'Create Quiz'}
          </button>
          <Link
            to="/quizzes"
            className="flex-1 text-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default QuizForm;
