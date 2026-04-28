import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ImageViewerProps {
    images: string[];
    onDelete?: (index: number) => void;
    readOnly?: boolean;
}

export function ImageViewer({ images, onDelete, readOnly = true }: ImageViewerProps) {
    const [currentIndex, setCurrentIndex] = useState<number | null>(null);

    if (!images || images.length === 0) return null;

    return (
        <>
            <div className="grid grid-cols-3 gap-2 mt-2">
                {images.map((img, i) => (
                    <div key={i} className="relative aspect-square cursor-pointer group">
                        <img 
                            src={img} 
                            alt={`Preview ${i + 1}`} 
                            className="w-full h-full object-cover rounded-md border border-slate-700 transition-opacity hover:opacity-80"
                            onClick={() => setCurrentIndex(i)}
                        />
                        {!readOnly && onDelete && (
                            <button
                                type="button"
                                className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-90 transition-opacity z-10"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(i);
                                }}
                            >
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {currentIndex !== null && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="fixed top-4 right-4 text-white hover:bg-white/20 z-[101]"
                        onClick={() => setCurrentIndex(null)}
                    >
                        <X className="w-8 h-8" />
                    </Button>
                    
                    {images.length > 1 && (
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="fixed left-4 md:left-8 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 z-[101] h-12 w-12"
                            onClick={() => setCurrentIndex((currentIndex - 1 + images.length) % images.length)}
                        >
                            <ChevronLeft className="w-10 h-10" />
                        </Button>
                    )}

                    <div className="w-full h-full p-4 md:p-12 flex items-center justify-center" onClick={() => setCurrentIndex(null)}>
                        <img 
                            src={images[currentIndex]} 
                            alt="Lightbox preview" 
                            className="max-w-full max-h-full object-contain select-none"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {images.length > 1 && (
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="fixed right-4 md:right-8 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 z-[101] h-12 w-12"
                            onClick={() => setCurrentIndex((currentIndex + 1) % images.length)}
                        >
                            <ChevronRight className="w-10 h-10" />
                        </Button>
                    )}
                    
                    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium tracking-widest bg-black/50 px-3 py-1 rounded-full z-[101]">
                        {currentIndex + 1} / {images.length}
                    </div>
                </div>
            )}
        </>
    );
}
