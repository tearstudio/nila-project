import { createContext, useContext, useState, type ReactNode } from 'react';

export interface ComplaintData {
  description: string;
  photoUrl: string;
  coordinates: [number, number] | string;
  category?: string;
  priority?: string;
  isAnonymous?: boolean;
}

interface ComplaintContextType {
  complaintData: ComplaintData | null;
  setComplaintData: (data: ComplaintData | null) => void;
}

const ComplaintContext = createContext<ComplaintContextType | undefined>(undefined);

export const ComplaintProvider = ({ children }: { children: ReactNode }) => {
  const [complaintData, setComplaintData] = useState<ComplaintData | null>(null);

  return (
    <ComplaintContext.Provider value={{ complaintData, setComplaintData }}>
      {children}
    </ComplaintContext.Provider>
  );
};

export const useComplaintContext = () => {
  const context = useContext(ComplaintContext);
  if (!context) {
    throw new Error('useComplaintContext must be used within a ComplaintProvider');
  }
  return context;
};
