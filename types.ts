

export enum CrowdLevel {
    QUIET = 'Quiet',
    MODERATE = 'Moderate',
    BUSY = 'Busy',
    JAM_PACKED = 'Jam-packed'
}

export enum HazardSeverity {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    CRITICAL = 'critical'
}

export interface ScoreFactor {
    factor: string;
    impact: number;
    description: string;
}

export interface CrowdData {
    current: CrowdLevel;
    trend: { time: string; level: number }[];
    predictionText: string;
}

export interface WeatherData {
    condition: string;
    temperature: number;
    rainChance: number;
    uvIndex: number;
    windSpeed: string;
    description: string;
}

export interface Hazard {
    type: string;
    severity: HazardSeverity;
    message: string;
}

export interface AccessData {
    travelTime: string;
    parkingLikelihood: 'High' | 'Medium' | 'Low';
    queueTime: string;
    notes: string;
}

export interface Alternative {
    name: string;
    score: number;
    reason: string;
}

export interface FloodData {
    status: 'Normal' | 'Alert' | 'Minor Flood' | 'Major Flood';
    basinName: string;
    waterLevel: string;
    trend: 'Rising' | 'Falling' | 'Stable';
    lastUpdated: string;
}

export interface ItineraryStop {
    time: string;
    location: string;
    activity: string;
    tip: string;
}

export interface TourSenseData {
    locationName: string;
    imageUrl?: string; 
    timestamp: string;
    experienceScore: number;
    scoreReasoning: ScoreFactor[];
    crowdLevel: CrowdData;
    weather: WeatherData;
    hazards: Hazard[];
    access: AccessData;
    alternatives: Alternative[];
    floodInfo?: FloodData;
    groundingSources?: { title: string; uri: string }[];
    itinerary?: ItineraryStop[];
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: Date;
}

export interface Hotel {
    name: string;
    rating: number;
    priceRange: string;
    description: string;
    amenities: string[];
    imageUrls: string[];
    address?: string;
    highlights?: string[];
}

export interface HotelFilter {
    budget: 'Economy' | 'Moderate' | 'Luxury';
    guests: number;
}

/**
 * Added Review interface to fix export errors in TravellerMoments, reviewService, and FloatingReviewPanel.
 */
export interface Review {
    id: string;
    locationName: string;
    userName: string;
    rating: number;
    text: string;
    imageUrls?: string[];
    timestamp: number;
    userAvatar?: string;
}
