
import React from 'react';

interface LoaderProps {
  message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 p-8 bg-gray-800/50 rounded-lg max-w-2xl mx-auto">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-cyan-400"></div>
      <p className="text-lg font-medium text-center text-gray-200">{message}</p>
    </div>
  );
};

export default Loader;
