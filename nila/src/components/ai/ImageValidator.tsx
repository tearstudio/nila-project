import { useState } from "react";
import { fakeValidateImage } from "@/utils/fakeAiValidator";

export default function ImageValidator({ onValid }: { onValid: (v: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    // If no file (e.g. user canceled upload dialog), do nothing or reset
    if (!file) {
      setIsValid(null);
      onValid(false);
      return;
    }

    // 1. Reset state & start loading
    setLoading(true);
    setIsValid(null);
    onValid(false); // Submit MUST be disabled while loading

    try {
      // 2. Perform simple fake validation
      const result = await fakeValidateImage(file);
      
      // 3. Update states based on result
      setIsValid(result.valid);
      onValid(result.valid);
    } catch (error) {
      // 4. Handle any unexpected throw safely
      setIsValid(false);
      onValid(false);
    } finally {
      // 5. Always stop loading
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="block w-full text-sm text-slate-500
          file:mr-4 file:py-2 file:px-4
          file:rounded-full file:border-0
          file:text-sm file:font-semibold
          file:bg-blue-50 file:text-blue-700
          hover:file:bg-blue-100"
      />

      {loading && (
        <p className="text-secondary text-sm font-medium animate-pulse">
          Analyzing image...
        </p>
      )}

      {!loading && isValid === true && (
        <p className="text-green-500 text-sm font-medium">
          Valid issue detected.
        </p>
      )}

      {!loading && isValid === false && (
        <p className="text-red-500 text-sm font-medium">
          Invalid image. Upload pothole or water leakage only.
        </p>
      )}
    </div>
  );
}
