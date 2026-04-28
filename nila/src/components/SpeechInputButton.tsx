import { useCallback, useEffect } from "react";
import { Mic } from "lucide-react";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SpeechInputButtonProps {
    onTranscript: (text: string) => void;
    className?: string;
    language?: "tamil" | "english";
}

export const SpeechInputButton = ({
    onTranscript,
    className,
    language = "english",
}: SpeechInputButtonProps) => {
    const langCode = language === "tamil" ? "ta-IN" : "en-US";

    const handleResult = useCallback(
        (text: string) => {
            onTranscript(text.trim());
        },
        [onTranscript]
    );

    const handleError = useCallback(
        (err: string) => {
            if (err !== "no-speech" && err !== "aborted") {
                toast.error("Speech Recognition Error", { description: err });
            }
        },
        []
    );

    const { isListening, toggleListening, error } = useSpeechToText({
        onResult: handleResult,
        onError: handleError,
        language: langCode,
    });

    useEffect(() => {
        if (error && error !== "no-speech" && error !== "aborted") {
            console.error("Speech Recognition Error:", error);
        }
    }, [error]);

    const title =
        language === "tamil"
            ? "பேசி உள்ளீடு செய்ய கிளிக் செய்யவும்"
            : "Click to dictate (Speech-to-Text)";

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleListening}
            className={cn(
                "relative group flex items-center justify-center transition-all duration-300 h-9 w-9 rounded-full overflow-visible",
                isListening
                    ? "bg-red-500/15 text-red-500 hover:bg-red-500/25 ring-1 ring-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                    : "text-muted-foreground hover:bg-secondary/80 hover:text-primary border border-transparent hover:border-border shadow-sm backdrop-blur-sm",
                className
            )}
            title={title}
        >
            {isListening ? (
                <>
                    {/* Pulsing ring indicator */}
                    <span className="absolute inset-0 rounded-full bg-red-500/40 animate-ping opacity-75" />
                    <Mic className="h-4 w-4 relative z-10 animate-pulse" />
                </>
            ) : (
                <Mic className="h-4 w-4" />
            )}
        </Button>
    );
};
