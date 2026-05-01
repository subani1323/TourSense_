import React, { useState } from 'react';
import { Review } from '../types';
import { Camera, Star, X, MapPin } from 'lucide-react';

const getTimeAgo = (timestamp: number) => {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return "Just now";
};

const MOCK_REVIEWS: Review[] = [
    {
        id: '1',
        locationName: 'Nine Arches Bridge',
        userName: 'Sarah Jenkins',
        rating: 5,
        text: 'The morning mist was magical. Arrive by 6:30 AM to beat the crowd!',
        imageUrls: ['https://images.unsplash.com/photo-1590606403217-06d9a164b0b1?q=80&w=800&auto=format&fit=crop'],
        timestamp: Date.now() - 172800000 // 2 days ago
    },
    {
        id: '2',
        locationName: 'Sigiriya Rock',
        userName: 'Rajiv Malhotra',
        rating: 4,
        text: 'Steep climb but worth it. The frescoes are stunning. Bring water!',
        imageUrls: ['https://images.unsplash.com/photo-1625752002381-8b2b78b01a65?q=80&w=800&auto=format&fit=crop'],
        timestamp: Date.now() - 604800000 // 1 week ago
    },
    {
        id: '3',
        locationName: 'Mirissa Beach',
        userName: 'Elena K.',
        rating: 5,
        text: 'Sunset vibes were unmatched. Good surf for beginners too.',
        imageUrls: ['https://images.unsplash.com/photo-1588258219511-64eb629cb833?q=80&w=800&auto=format&fit=crop'],
        timestamp: Date.now() - 86400000 // Yesterday
    },
    {
        id: '4',
        locationName: 'Galle Fort',
        userName: 'Tom & Jerry',
        rating: 5,
        text: 'Walked the ramparts at dusk. So much history in one place.',
        imageUrls: ['https://images.unsplash.com/photo-1559663673-c60350d7718b?q=80&w=800&auto=format&fit=crop'],
        timestamp: Date.now() - 259200000 // 3 days ago
    }
];

const TravellerMoments: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Form State
  const [newLoc, setNewLoc] = useState('');
  const [newText, setNewText] = useState('');

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const newReview: Review = {
        id: Date.now().toString(),
        locationName: newLoc,
        userName: 'You (Just now)',
        rating: 5,
        text: newText,
        imageUrls: [`https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop`], // Placeholder
        timestamp: Date.now()
    };
    setReviews([newReview, ...reviews]);
    setIsUploadOpen(false);
    setNewLoc('');
    setNewText('');
  };

  return (
    <div className="mt-16 border-t border-slate-200 pt-12">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
             <Camera className="w-6 h-6 text-primary" /> Traveller Moments
           </h2>
           <p className="text-slate-500 text-sm mt-1">Real captures from the community.</p>
        </div>
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
        >
          Share Your Moment
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {reviews.map((review) => (
            <div 
              key={review.id} 
              onClick={() => setSelectedReview(review)}
              className="group cursor-pointer relative aspect-square rounded-xl overflow-hidden bg-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
               <img src={review.imageUrls?.[0]} alt={review.locationName} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity"></div>
               <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <h4 className="font-bold text-sm truncate">{review.locationName}</h4>
                  <div className="flex items-center gap-1 text-xs text-slate-300 mt-1">
                     <span className="flex text-yellow-400">
                        {[...Array(review.rating)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                     </span>
                     <span>• {review.userName}</span>
                  </div>
               </div>
            </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in" onClick={() => setSelectedReview(null)}>
            <button className="absolute top-4 right-4 text-white/50 hover:text-white p-2">
                <X className="w-8 h-8" />
            </button>
            <div className="bg-white rounded-2xl overflow-hidden max-w-4xl w-full flex flex-col md:flex-row shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="md:w-2/3 h-[400px] md:h-[500px] bg-black">
                   <img src={selectedReview.imageUrls?.[0]} className="w-full h-full object-contain" alt={selectedReview.locationName} />
                </div>
                <div className="md:w-1/3 p-6 md:p-8 flex flex-col">
                   <div className="mb-4">
                      <h3 className="text-2xl font-bold text-slate-900">{selectedReview.locationName}</h3>
                      <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                         <MapPin className="w-4 h-4" /> Sri Lanka
                      </div>
                   </div>
                   
                   <div className="flex items-center gap-2 mb-6">
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                        {selectedReview.userName.charAt(0)}
                      </div>
                      <div>
                         <div className="font-medium text-slate-900">{selectedReview.userName}</div>
                         <div className="text-xs text-slate-500">{getTimeAgo(selectedReview.timestamp)}</div>
                      </div>
                      <div className="ml-auto flex text-yellow-400">
                         {[...Array(selectedReview.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                      </div>
                   </div>

                   <p className="text-slate-600 italic leading-relaxed text-lg flex-grow">
                      "{selectedReview.text}"
                   </p>
                   
                   <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-center">
                      <span className="text-xs text-slate-400">Verified Visit</span>
                      <button className="text-primary font-medium text-sm hover:underline">Read full guide</button>
                   </div>
                </div>
            </div>
        </div>
      )}

      {/* Upload Modal (Simplified) */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsUploadOpen(false)}>
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-900">Share Moment</h3>
                    <button onClick={() => setIsUploadOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
                </div>
                <form onSubmit={handleUpload}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                        <input type="text" required value={newLoc} onChange={e => setNewLoc(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none" placeholder="e.g. Temple of Tooth" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Your Experience</label>
                        <textarea required value={newText} onChange={e => setNewText(e.target.value)} rows={3} className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none" placeholder="How was the crowd? The view?" />
                    </div>
                    <button type="submit" className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-sky-600 transition-colors">Post Moment</button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default TravellerMoments;