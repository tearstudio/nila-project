import { useState } from 'react';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';

export const useNotification = () => {
  const [isNotifying, setIsNotifying] = useState(false);
  const addNotification = useAppStore((state) => state.addNotification);

  const notifyCitizenAndAuthority = async (complaintId: string) => {
    setIsNotifying(true);
    try {
      // 1. Citizen Notification
      toast.success('Report Submitted Successfully', {
        description: `Your report (ID: ${complaintId}) is now live.`,
        duration: 5000,
      });

      // 2. Authority Notification: Simulated API call
      await new Promise<void>((resolve) => setTimeout(resolve, 2000));

      addNotification({
        complaintId,
        message: `New complaint (${complaintId}) received and requires review.`,
      });
    } finally {
      setIsNotifying(false);
    }
  };

  return { notifyCitizenAndAuthority, isNotifying };
};
