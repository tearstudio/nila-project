import { useState, useEffect, useRef, useCallback } from 'react';

interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList;
    resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message: string;
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    abort(): void;
    onresult: (this: SpeechRecognition, ev: SpeechRecognitionEvent) => any;
    onerror: (this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any;
    onend: (this: SpeechRecognition, ev: Event) => any;
}

interface SpeechRecognitionConstructor {
    new(): SpeechRecognition;
}

declare global {
    interface Window {
        SpeechRecognition: SpeechRecognitionConstructor;
        webkitSpeechRecognition: SpeechRecognitionConstructor;
    }
}

interface UseSpeechToTextProps {
    onResult: (text: string) => void;
    onError?: (error: string) => void;
    language?: string;
    continuous?: boolean;
}

export function useSpeechToText({ onResult, onError, language = 'en-US', continuous = false }: UseSpeechToTextProps) {
    const [isListening, setIsListening] = useState(false);
    const [error, setErrorState] = useState<string | null>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    const setError = useCallback((err: string | null) => {
        setErrorState(err);
        if (onError && err) onError(err);
    }, [onError])

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setError('Speech Recognition API is not supported in this browser.');
            return;
        }

        try {
            const recognition = new SpeechRecognition();
            recognition.continuous = continuous;
            recognition.interimResults = false;
            recognition.lang = language;

            recognition.onresult = (event) => {
                const current = event.resultIndex;
                const transcript = event.results[current][0].transcript;
                onResult(transcript);
            };

            recognition.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setError(`Speech recognition error: ${event.error}`);
                setIsListening(false);
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current = recognition;
        } catch (err: any) {
            setError(err.message);
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, [onResult, language, continuous, setError]);

    const toggleListening = useCallback(() => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            setError(null);
            try {
                recognitionRef.current?.start();
                setIsListening(true);
            } catch (err: any) {
                // Handle cases where start() is called while already started
                setError(err.message);
            }
        }
    }, [isListening]);

    return { isListening, error, toggleListening };
}
