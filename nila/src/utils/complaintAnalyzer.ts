export type ComplaintCategory = 'Road' | 'Flooding' | 'Electricity' | 'Sanitation' | 'Water Supply' | 'Emergency' | 'Other';
export type ComplaintPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export function analyzeCategory(description: string): ComplaintCategory {
    const desc = description.toLowerCase();
    
    // Check based on broad keywords per category
    if (['road', 'pothole', 'street', 'highway', 'traffic'].some(kw => desc.includes(kw))) {
        return 'Road';
    }
    if (['flood', 'rain', 'waterlogging', 'overflow'].some(kw => desc.includes(kw))) {
        return 'Flooding';
    }
    if (['electric', 'power', 'light', 'wire', 'shock', 'pole'].some(kw => desc.includes(kw))) {
        return 'Electricity';
    }
    if (['sanitation', 'garbage', 'dirty', 'trash', 'waste', 'smell', 'sewage'].some(kw => desc.includes(kw))) {
        return 'Sanitation';
    }
    if (['water supply', 'pipe', 'leak', 'drinking water', 'drain'].some(kw => desc.includes(kw))) {
        return 'Water Supply';
    }
    
    return 'Other';
}

export function analyzePriority(description: string): ComplaintPriority {
    const desc = description.toLowerCase();
    
    // Critical: flood, fire, accident, collapse, electric shock
    if (['flood', 'fire', 'accident', 'collapse', 'electric shock'].some(kw => desc.includes(kw))) {
        return 'Critical';
    }
    
    // High: broken, dangerous, hazard, blocked, leaking
    if (['broken', 'dangerous', 'hazard', 'blocked', 'leaking'].some(kw => desc.includes(kw))) {
        return 'High';
    }
    
    // Medium: pothole, dim, dirty, smell, noise
    if (['pothole', 'dim', 'dirty', 'smell', 'noise'].some(kw => desc.includes(kw))) {
        return 'Medium';
    }
    // Low
    return 'Low';
}

export function getCategoryBadgeStyle(category: ComplaintCategory): string {
    switch (category) {
        case 'Road': return 'bg-orange-900/50 text-orange-400 border-orange-700';
        case 'Flooding': return 'bg-cyan-900/50 text-cyan-400 border-cyan-700';
        case 'Electricity': return 'bg-yellow-900/50 text-yellow-400 border-yellow-700';
        case 'Sanitation': return 'bg-emerald-900/50 text-emerald-400 border-emerald-700';
        case 'Water Supply': return 'bg-blue-900/50 text-blue-400 border-blue-700';
        case 'Emergency': return 'bg-red-600 animate-pulse text-white border-red-500 shadow-lg shadow-red-900/50';
        default: return 'bg-slate-800 text-slate-300 border-slate-600';
    }
}

export function getPriorityBadgeStyle(priority: ComplaintPriority): string {
    switch (priority) {
        case 'Critical': return 'bg-red-900 text-red-100 border-red-500 shadow-sm shadow-red-900/50';
        case 'High': return 'bg-orange-900/80 text-orange-200 border-orange-600';
        case 'Medium': return 'bg-yellow-900/50 text-yellow-300 border-yellow-700';
        case 'Low': return 'bg-green-900/50 text-green-300 border-green-700';
    }
}
