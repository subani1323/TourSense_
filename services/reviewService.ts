
import { Review } from '../types';
import { supabase } from './supabaseClient';

// Fallback/Seed data to show ONLY if connection completely fails
const SEED_DATA: Review[] = [
  {
    id: 'seed-1',
    locationName: 'Nine Arches Bridge',
    userName: 'Alex R.',
    rating: 5,
    text: 'The futuristic vibe of the train arriving is unmatched. Best visited at sunrise.',
    imageUrls: ['https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?q=80&w=800&auto=format&fit=crop'],
    timestamp: Date.now() - 86400000 * 2
  },
  {
    id: 'seed-2',
    locationName: 'Sigiriya',
    userName: 'Maya S.',
    rating: 4,
    text: 'Crowded but the view is galactic. Ensure you bring water.',
    imageUrls: [
        'https://images.unsplash.com/photo-1588258219511-64eb629cb833?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1625752002381-8b2b78b01a65?q=80&w=800&auto=format&fit=crop'
    ],
    timestamp: Date.now() - 86400000 * 5
  }
];

// In-memory storage for fallback
let localMemoryReviews: Review[] = [];
let isOfflineMode = false;

export const getReviews = async (): Promise<Review[]> => {
  // If we are in offline mode, return local data
  if (isOfflineMode) {
    return [...localMemoryReviews, ...SEED_DATA];
  }

  if (!supabase) {
    return SEED_DATA;
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      // If table missing or project issues, switch to offline
      if (error.code === '42P01' || error.message.includes('Could not find') || error.message.includes('Failed to fetch')) {
        isOfflineMode = true;
        return [...localMemoryReviews, ...SEED_DATA];
      }
      return SEED_DATA;
    }

    if (!data || data.length === 0) {
      return [];
    }

    const dbReviews = data.map((item: any) => ({
      id: item.id,
      locationName: item.location_name,
      userName: item.user_name,
      rating: item.rating,
      text: item.text,
      imageUrls: item.image_urls || [],
      timestamp: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
      userAvatar: item.user_avatar
    }));

    return dbReviews;

  } catch (e: any) {
    // Silence common network fetch errors for a cleaner experience
    if (e?.message?.includes('Failed to fetch')) {
        isOfflineMode = true;
    } else {
        console.warn("Database sync interrupted, using local cache.");
    }
    return [...localMemoryReviews, ...SEED_DATA];
  }
};

export const uploadReview = async (reviewData: Omit<Review, 'id' | 'timestamp'>): Promise<Review> => {
  const { locationName, userName, rating, text, imageUrls } = reviewData;

  const tempId = Date.now().toString();
  const localReviewObject: Review = {
    id: tempId,
    locationName,
    userName,
    rating,
    text,
    imageUrls: imageUrls || [],
    timestamp: Date.now(),
    userAvatar: undefined
  };

  if (isOfflineMode || !supabase) {
    localMemoryReviews.unshift(localReviewObject);
    await new Promise(r => setTimeout(r, 800));
    return localReviewObject;
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert([
        {
          location_name: locationName,
          user_name: userName,
          rating: rating,
          text: text,
          image_urls: imageUrls || [], 
        }
      ])
      .select()
      .single();

    if (error) {
      isOfflineMode = true;
      localMemoryReviews.unshift(localReviewObject);
      return localReviewObject;
    }

    return {
      id: data.id,
      locationName: data.location_name,
      userName: data.user_name,
      rating: data.rating,
      text: data.text,
      imageUrls: data.image_urls,
      timestamp: new Date(data.created_at).getTime(),
      userAvatar: data.user_avatar
    };
  } catch (e) {
    isOfflineMode = true;
    localMemoryReviews.unshift(localReviewObject);
    return localReviewObject;
  }
};
