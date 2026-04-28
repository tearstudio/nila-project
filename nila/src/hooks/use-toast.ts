import { toast } from "sonner"

// Re-export toast in a hook-friendly way for compatibility
export function useToast() {
    return {
        toast: (options: {
            title?: string;
            description?: string;
            variant?: "default" | "destructive";
        }) => {
            if (options.variant === "destructive") {
                toast.error(options.title, { description: options.description });
            } else {
                toast.success(options.title, { description: options.description });
            }
        },
    };
}
