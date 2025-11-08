import React from 'react';
import { ImageResult } from '../types';

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const ShareIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
    </svg>
);


const ImageCard: React.FC<{ image: ImageResult; index: number }> = ({ image, index }) => {
    const downloadImage = () => {
        const link = document.createElement('a');
        link.href = `data:image/jpeg;base64,${image.base64}`;
        link.download = `meteorite-journey-${index + 1}.jpeg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const base64toFile = async (base64: string, filename: string): Promise<File> => {
        const res = await fetch(`data:image/jpeg;base64,${base64}`);
        const blob = await res.blob();
        return new File([blob], filename, { type: 'image/jpeg' });
    }

    const shareImage = async () => {
        if (!navigator.share) {
            alert('Chức năng chia sẻ không được hỗ trợ trên trình duyệt này.');
            return;
        }

        try {
            const fileName = `meteorite-journey-${index + 1}.jpeg`;
            const file = await base64toFile(image.base64, fileName);
            
            await navigator.share({
                title: 'Hành trình của Thiên thạch',
                text: `Hãy xem hình ảnh tuyệt vời này từ hành trình của một thiên thạch! - ${image.prompt}`,
                files: [file],
            });
        } catch (error) {
            if ((error as Error).name !== 'AbortError') {
                 console.error('Lỗi khi chia sẻ:', error);
            }
        }
    };


    return (
        <div 
            className="group relative overflow-hidden rounded-xl shadow-lg transition-transform duration-300 ease-in-out hover:scale-105 bg-gray-800 animate-card"
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <img
                src={`data:image/jpeg;base64,${image.base64}`}
                alt={image.prompt}
                className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>
            <div className="absolute bottom-0 left-0 p-4 text-white">
                <p className="text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">{image.prompt}</p>
            </div>
            <div className="absolute top-4 right-4 flex space-x-2">
                 <button onClick={downloadImage} className="flex items-center bg-black/50 text-white py-2 px-3 rounded-lg text-sm font-semibold backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-cyan-500">
                    <DownloadIcon />
                    Tải về
                </button>
                 {navigator.share && (
                    <button onClick={shareImage} className="flex items-center bg-black/50 text-white py-2 px-3 rounded-lg text-sm font-semibold backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-green-500">
                        <ShareIcon />
                        Chia sẻ
                    </button>
                 )}
            </div>
        </div>
    );
};

// FIX: Define ImageGridProps interface
interface ImageGridProps {
  images: ImageResult[];
}

const ImageGrid: React.FC<ImageGridProps> = ({ images }) => {
  return (
    <div className="w-full">
        <h2 className="text-3xl font-bold text-center mb-8">Hành trình của Thiên thạch</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
           {images.map((img, index) => (
                <ImageCard key={index} image={img} index={index} />
           ))}
        </div>
    </div>
  );
};

export default ImageGrid;