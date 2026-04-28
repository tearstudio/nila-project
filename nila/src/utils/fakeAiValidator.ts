export async function fakeValidateImage(file: File): Promise<{
  valid: boolean;
  reason: string;
}> {
  return new Promise((resolve) => {
    // 1-second fixed delay to show "Analyzing image..."
    setTimeout(() => {
      try {
        if (!file || !file.name) {
          resolve({ valid: false, reason: "Invalid file selection." });
          return;
        }
        
        const fileName = file.name.toLowerCase();
        
        // Exact keyword check as requested
        const allowedKeywords = [
          "pothole",
          "road",
          "crack",
          "water",
          "leak",
          "pipe",
          "drain"
        ];

        const isValid = allowedKeywords.some(keyword => fileName.includes(keyword));

        if (isValid) {
          resolve({
            valid: true,
            reason: "Valid issue detected based on file name."
          });
        } else {
          resolve({
            valid: false,
            reason: "Invalid image name. Needs allowed keywords."
          });
        }
      } catch (error) {
        // Fallback for any unexpected errors
        resolve({
          valid: false,
          reason: "Error processing image validation."
        });
      }
    }, 1000);
  });
}
