import { useAppStore } from '@/store/useAppStore';

export const translations = {
    english: {
        // Navigation & General
        dashboard: 'Dashboard',
        reportIssue: 'Report Issue',
        trackStatus: 'Track Status',
        workers: 'Workers Directory',
        authorityContact: 'Authority Contact',
        profile: 'Profile',
        home: 'Home',
        
        // Header
        systemOnline: 'System Online',
        notifications: 'Notifications',
        noNotifications: 'No system notifications',
        new: 'New',

        // Dashboards
        authorityCommandCenter: 'Authority Command Center',
        officerId: 'Officer ID',
        totalIncidents: 'Total Incidents',
        active: 'Active',
        pending: 'Pending',
        resolved: 'Resolved',
        inProgress: 'In Progress',
        incidentDispatchQueue: 'Incident Dispatch Queue',
        manageAndUpdate: 'Manage and update statuses of reported incidents',
        searchId: 'Search ID...',
        allCategories: 'All Categories',
        sortByPriority: 'Sort by Priority',
        sortByUpvotes: 'Sort by Upvotes',
        action: 'Action',
        manage: 'Manage',

        // Form & Inputs
        descriptionPlaceholder: 'Describe the issue...',
        submitComplaint: 'Submit Complaint',
        useMyLocation: 'Use My Location',
        category: 'Category',
        priority: 'Priority',
        status: 'Status',
        time: 'Time',
        description: 'Description',
        upvotes: 'Upvotes',

        // Categories
        Road: 'Road',
        Flooding: 'Flooding',
        Electricity: 'Electricity',
        Sanitation: 'Sanitation',
        WaterSupply: 'Water Supply',
        Emergency: 'Emergency',
        Other: 'Other',

        // Priorities
        Critical: 'Critical',
        High: 'High',
        Medium: 'Medium',
        Low: 'Low'
    },
    tamil: {
        // Navigation & General
        dashboard: 'முகப்பு',
        reportIssue: 'புகார் அளிக்க',
        trackStatus: 'நிலை அறிய',
        workers: 'பணியாளர்கள்',
        authorityContact: 'அதிகாரிகள் தொடர்பு',
        profile: 'சுயவிவரம்',
        home: 'முகப்பு',

        // Header
        systemOnline: 'கணினி இயங்குகிறது',
        notifications: 'அறிவிப்புகள்',
        noNotifications: 'அறிவிப்புகள் ஏதுமில்லை',
        new: 'புதிய',

        // Dashboards
        authorityCommandCenter: 'அதிகாரிகள் கட்டுப்பாட்டு மையம்',
        officerId: 'அதிகாரி எண்',
        totalIncidents: 'மொத்த புகார்கள்',
        active: 'செயலில்',
        pending: 'நிலுவையில்',
        resolved: 'தீர்க்கப்பட்டது',
        inProgress: 'நடவடிக்கையில்',
        incidentDispatchQueue: 'புகார்கள் பட்டியல்',
        manageAndUpdate: 'புகார்களின் நிலையை நிர்வகிக்கவும் புதுப்பிக்கவும்',
        searchId: 'எண்ணை தேடுங்கள்...',
        allCategories: 'அனைத்து பிரிவுகளும்',
        sortByPriority: 'முக்கியத்துவம் அடிப்படையில் வரிசைப்படுத்து',
        sortByUpvotes: 'வாக்குகள் அடிப்படையில் வரிசைப்படுத்து',
        action: 'செயல்',
        manage: 'நிர்வகி',

        // Form & Inputs
        descriptionPlaceholder: 'பிரச்சனையை விவரிக்கவும்...',
        submitComplaint: 'புகாரை சமர்ப்பி',
        useMyLocation: 'எனது இருப்பிடத்தை பயன்படுத்து',
        category: 'பிரிவு',
        priority: 'முக்கியத்துவம்',
        status: 'நிலை',
        time: 'நேரம்',
        description: 'விளக்கம்',
        upvotes: 'வாக்குகள்',

        // Categories
        Road: 'சாலை',
        Flooding: 'வெள்ளம்',
        Electricity: 'மின்சாரம்',
        Sanitation: 'சுகாதாரம்',
        WaterSupply: 'தண்ணீர் விநியோகம்',
        Emergency: 'அவசரம்',
        Other: 'மற்றவை',

        // Priorities
        Critical: 'மிக முக்கியம்',
        High: 'முக்கியம்',
        Medium: 'நடுத்தரம்',
        Low: 'குறைந்த'
    }
};

type ValidKeys = keyof typeof translations.english;

export const useTranslation = () => {
    const lang = useAppStore(state => state.language);
    
    const t = (key: ValidKeys | string): string => {
        const dictionary = translations[lang as 'english' | 'tamil'] || translations.english;
        return (dictionary as any)[key] || key;
    };

    return { t, lang };
};
