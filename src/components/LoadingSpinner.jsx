const LoadingSpinner = ({ text = 'Loading...' }) => (
  <div className="min-h-[200px] flex flex-col items-center justify-center gap-3">
    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    <p className="text-gray-500 text-sm">{text}</p>
  </div>
);

export default LoadingSpinner;
