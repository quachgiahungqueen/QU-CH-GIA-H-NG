
import React from 'react';

const MeteorIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2 11 13" />
    <path d="m22 2-7 2-4 7-2-2-7 4 4-7 2-2 7-4Z" />
    <path d="m13 11-3 3" />
    <path d="M7.5 10.5c-1-1.5-1-4 .5-5.5" />
  </svg>
);


const Header: React.FC = () => {
  return (
    <header className="py-6 sm:py-8">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
        <MeteorIcon />
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white text-center tracking-tight">
          AI Meteorite Journey Visualizer
        </h1>
      </div>
       <p className="text-center text-lg text-gray-400 mt-4">
        Tải lên hình ảnh một hòn đá để AI phân tích và tạo ra một cuộc hành trình ngoạn mục.
       </p>
    </header>
  );
};

export default Header;
