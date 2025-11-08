import React, { useState, useCallback } from 'react';
import { analyzeRock, generateJourneyImages, fileToBase64 } from './services/geminiService';
import { AppStatus, ImageResult } from './types';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import Loader from './components/Loader';
import ImageGrid from './components/ImageGrid';

const CACHE_PREFIX = 'meteorite_journey_';

// Caching functions
const getCacheKey = (file: File): string => {
    return `${CACHE_PREFIX}${file.name}_${file.size}_${file.lastModified}`;
};

const saveToCache = (key: string, images: ImageResult[]) => {
    try {
        localStorage.setItem(key, JSON.stringify(images));
    } catch (error) {
        console.error("Failed to save to cache:", error);
    }
};

const loadFromCache = (key: string): ImageResult[] | null => {
    try {
        const cachedData = localStorage.getItem(key);
        if (cachedData) {
            return JSON.parse(cachedData);
        }
        return null;
    } catch (error) {
        console.error("Failed to load from cache:", error);
        return null;
    }
};

const UserChoiceMessage: React.FC<{ reason: string; onConfirm: () => void; onCancel: () => void; }> = ({ reason, onConfirm, onCancel }) => (
    <div className="text-center p-8 bg-gray-800 border border-cyan-500 rounded-lg max-w-2xl mx-auto shadow-lg">
        <h3 className="text-2xl font-bold text-cyan-300">Nhận định từ AI</h3>
        <p className="mt-4 text-lg text-gray-300 italic">"{reason}"</p>
        <p className="mt-6 text-lg text-white">AI không hoàn toàn chắc chắn. Bạn có muốn tiếp tục tạo hành trình cho hòn đá này không?</p>
        <div className="mt-8 flex justify-center space-x-4">
             <button
                onClick={onCancel}
                className="px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-500 transition-colors duration-300"
            >
                Chọn ảnh khác
            </button>
            <button
                onClick={onConfirm}
                className="px-6 py-3 bg-cyan-500 text-white font-bold rounded-lg shadow-lg hover:bg-cyan-600 transition-all duration-300 transform hover:scale-105"
            >
                Vẫn tiếp tục
            </button>
        </div>
    </div>
);


const NotMeteoriteMessage: React.FC<{ reason: string }> = ({ reason }) => (
    <div className="text-center p-8 bg-gray-800 border border-yellow-600 rounded-lg max-w-2xl mx-auto shadow-lg">
        <h3 className="text-2xl font-bold text-yellow-300">Nhận định từ AI</h3>
        <p className="mt-4 text-lg text-gray-300 italic">"{reason}"</p>
        <p className="mt-6 text-lg text-white">Dựa trên phân tích, đây rất có thể không phải là thiên thạch. Vui lòng thử với một hình ảnh khác.</p>
    </div>
);

const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
     <div className="text-center p-8 bg-red-900/50 border border-red-600 rounded-lg max-w-2xl mx-auto">
        <h3 className="text-2xl font-bold text-red-300">Đã xảy ra lỗi</h3>
        <p className="mt-2 text-lg text-red-200">{message}</p>
    </div>
);


function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<AppStatus>('idle');
  const [generatedImages, setGeneratedImages] = useState<ImageResult[]>([]);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fileUploadError, setFileUploadError] = useState<string>('');
  const [analysisReason, setAnalysisReason] = useState('');

  const handleFileSelect = (file: File) => {
    const cacheKey = getCacheKey(file);
    const cachedImages = loadFromCache(cacheKey);

    setFileUploadError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));

    if (cachedImages) {
        console.log("Loaded from cache!");
        setGeneratedImages(cachedImages);
        setStatus('success');
    } else {
        // If not in cache, just set the file and wait for user to click Analyze
        setStatus('idle'); 
        setGeneratedImages([]);
    }
  };

  const handleFileError = (message: string) => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setFileUploadError(message);
    setStatus('idle');
  };
  
  const resetState = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setStatus('idle');
    setGeneratedImages([]);
    setLoadingMessage('');
    setErrorMessage('');
    setFileUploadError('');
    setAnalysisReason('');
  }
  
  const startImageGeneration = useCallback(async () => {
    if (!selectedFile) return;

    setStatus('generating');
    setGeneratedImages([]);
    setLoadingMessage('Phát hiện thiên thạch! Bắt đầu tạo hành trình hình ảnh...');

    try {
        const base64Image = await fileToBase64(selectedFile);
        const images = await generateJourneyImages(base64Image, selectedFile.type, (index, total) => {
            setLoadingMessage(`Đang tạo ảnh ${index} / ${total}...`);
        });

        setGeneratedImages(images);
        const cacheKey = getCacheKey(selectedFile);
        saveToCache(cacheKey, images);
        setStatus('success');

    } catch (error) {
        console.error("Error during image generation:", error);
        setErrorMessage('Không thể tạo hình ảnh. Vui lòng thử lại.');
        setStatus('error');
    }

  }, [selectedFile]);


  const handleAnalyzeClick = useCallback(async () => {
    if (!selectedFile) return;
    
    // Check cache one more time in case file was selected but not processed
    const cacheKey = getCacheKey(selectedFile);
    const cachedImages = loadFromCache(cacheKey);
    if (cachedImages) {
        setGeneratedImages(cachedImages);
        setStatus('success');
        return;
    }

    setStatus('analyzing');
    setGeneratedImages([]);
    setErrorMessage('');
    setLoadingMessage('Đang phân tích hình ảnh... AI đang làm việc.');

    const HIGH_CONFIDENCE_THRESHOLD = 0.8;
    const LOW_CONFIDENCE_THRESHOLD = 0.4;

    try {
      const base64Image = await fileToBase64(selectedFile);
      const analysis = await analyzeRock(base64Image, selectedFile.type);
      
      setAnalysisReason(analysis.detailedReasoning);

      if (analysis.confidenceScore >= HIGH_CONFIDENCE_THRESHOLD) {
        // High confidence, it's a meteorite. Generate journey.
        await startImageGeneration();
      } else if (analysis.confidenceScore > LOW_CONFIDENCE_THRESHOLD) {
        // Medium confidence, it might be a meteorite. Ask user.
        setStatus('awaiting_user_choice');
      } else {
        // Low confidence, it's not a meteorite. Show message and stop.
        setStatus('not_meteorite');
      }

    } catch (error) {
      console.error(error);
      setErrorMessage('Không thể xử lý yêu cầu. Vui lòng thử lại.');
      setStatus('error');
    }
  }, [selectedFile, startImageGeneration]);
  
  const handleForceGenerate = useCallback(async () => {
    try {
        await startImageGeneration();
    } catch(error) {
         console.error(error);
         setErrorMessage('Không thể tạo hình ảnh. Vui lòng thử lại.');
         setStatus('error');
    }
  }, [startImageGeneration]);

  const isLoading = status === 'analyzing' || status === 'generating';

  const renderContent = () => {
    // If we have images, we should show them, unless we are in a loading state.
    if (status === 'success' && generatedImages.length > 0) {
      return <ImageGrid images={generatedImages} />;
    }

    switch (status) {
      case 'analyzing':
      case 'generating':
        return <Loader message={loadingMessage} />;
      case 'awaiting_user_choice':
        return <UserChoiceMessage reason={analysisReason} onConfirm={handleForceGenerate} onCancel={resetState} />;
      case 'not_meteorite':
        return <NotMeteoriteMessage reason={analysisReason} />;
      case 'error':
        return <ErrorMessage message={errorMessage} />;
      case 'idle':
      default:
        // Don't show the Analyze button if we already have cached images to show
        const showAnalyzeButton = selectedFile && !fileUploadError && generatedImages.length === 0;
        return (
            <>
                <FileUpload 
                  onFileSelect={handleFileSelect} 
                  onFileError={handleFileError}
                  previewUrl={previewUrl} 
                  disabled={isLoading} 
                />
                {fileUploadError && <p className="mt-4 text-red-400 text-center">{fileUploadError}</p>}
                 {showAnalyzeButton && (
                    <button
                        onClick={handleAnalyzeClick}
                        disabled={isLoading}
                        className="mt-8 px-8 py-4 bg-cyan-500 text-white font-bold text-lg rounded-lg shadow-lg hover:bg-cyan-600 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cyan-300"
                    >
                    Phân tích
                    </button>
                )}
            </>
        )
    }
  }
  
  const shouldShowResetButton = status === 'success' || status === 'awaiting_user_choice' || status === 'error' || status === 'not_meteorite';

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
       <div 
        className="absolute inset-0 -z-10 h-full w-full bg-gray-900 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"
       >
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-cyan-400 opacity-20 blur-[100px]"></div>
       </div>

      <div className="container mx-auto max-w-7xl flex flex-col items-center">
        <Header />
        <main className="w-full mt-8 flex flex-col items-center space-y-8">
          {renderContent()}
          {shouldShowResetButton && (
            <button
                onClick={resetState}
                className="mt-8 px-8 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors duration-300 focus:outline-none focus:ring-4 focus:ring-gray-500"
            >
                Phân tích ảnh khác
            </button>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;