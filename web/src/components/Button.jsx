const VARIANTS = {
  primary: 'bg-gray-900 text-white shadow-sm hover:bg-gray-700',
  secondary: 'border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50',
};

export default function Button({ variant = 'primary', className = '', ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}