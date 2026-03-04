import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuestion, createQuestion, updateQuestion } from '../services/questionService';
import LoadingSpinner from '../components/LoadingSpinner';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const QuestionForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loadingData, setLoadingData] = useState(isEdit);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      text: '',
      option0: '',
      option1: '',
      option2: '',
      option3: '',
      correctAnswerIndex: '0',
      keywords: '',
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    const fetchQuestion = async () => {
      try {
        const q = await getQuestion(id);
        reset({
          text: q.text,
          option0: q.options[0] || '',
          option1: q.options[1] || '',
          option2: q.options[2] || '',
          option3: q.options[3] || '',
          correctAnswerIndex: String(q.correctAnswerIndex),
          keywords: q.keywords?.join(', ') || '',
        });
      } catch {
        toast.error('Question not found');
        navigate('/questions');
      } finally {
        setLoadingData(false);
      }
    };
    fetchQuestion();
  }, [id, isEdit, navigate, reset]);

  const onSubmit = async (values) => {
    const options = [values.option0, values.option1, values.option2, values.option3];
    const keywords = values.keywords
      ? values.keywords.split(',').map((k) => k.trim()).filter(Boolean)
      : [];

    const payload = {
      text: values.text,
      options,
      correctAnswerIndex: parseInt(values.correctAnswerIndex),
      keywords,
    };

    try {
      if (isEdit) {
        await updateQuestion(id, payload);
        toast.success('Question updated!');
        navigate('/questions');
      } else {
        await createQuestion(payload);
        toast.success('Question created!');
        navigate('/questions');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save question');
    }
  };

  if (loadingData) return <LoadingSpinner text="Loading..." />;

  const correctAnswerIndex = watch('correctAnswerIndex');

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEdit ? '✏️ Edit Question' : '➕ Add New Question'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow p-6 space-y-5">
        {/* Question text */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Question Text <span className="text-red-500">*</span>
          </label>
          <textarea
            {...register('text', { required: 'Question text is required' })}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            placeholder="Enter your question here..."
          />
          {errors.text && <p className="text-red-500 text-xs mt-1">{errors.text.message}</p>}
        </div>

        {/* Options */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Answer Options <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {OPTION_LABELS.map((label, i) => (
              <div key={i} className="flex items-center gap-2">
                <span
                  className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold flex-shrink-0 ${
                    String(i) === correctAnswerIndex
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {label}
                </span>
                <input
                  type="text"
                  {...register(`option${i}`, { required: `Option ${label} is required` })}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={`Option ${label}`}
                />
              </div>
            ))}
          </div>
          {[0, 1, 2, 3].some((i) => errors[`option${i}`]) && (
            <p className="text-red-500 text-xs mt-1">All 4 options are required</p>
          )}
        </div>

        {/* Correct Answer */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Correct Answer <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-3">
            {OPTION_LABELS.map((label, i) => (
              <label key={i} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  value={String(i)}
                  {...register('correctAnswerIndex', { required: true })}
                  className="accent-green-500"
                />
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Keywords */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Keywords <span className="text-gray-400 font-normal">(comma separated, optional)</span>
          </label>
          <input
            type="text"
            {...register('keywords')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g. math, algebra, equations"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Question' : 'Create Question'}
          </button>
          <Link
            to="/questions"
            className="flex-1 text-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default QuestionForm;
