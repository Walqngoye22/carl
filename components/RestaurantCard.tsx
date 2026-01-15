
import React from 'react';
import { Restaurant } from '../types';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick: (id: string) => void;
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant, onClick }) => {
  return (
    <div 
      onClick={() => onClick(restaurant.id)}
      className="bg-white rounded-2xl border border-slate-100 p-4 flex gap-4 cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]"
    >
      <img 
        src={restaurant.image} 
        alt={restaurant.name} 
        className="w-24 h-24 rounded-xl object-cover bg-slate-100"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-slate-900 text-lg truncate">{restaurant.name}</h3>
        <p className="text-slate-500 text-sm flex items-center gap-1 mb-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          {restaurant.city}
        </p>
        
        <div className="flex items-center gap-2 mb-2">
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <svg 
                key={i} 
                className={`w-4 h-4 ${i < Math.floor(restaurant.averageRating) ? 'fill-current' : 'text-slate-200 fill-current'}`} 
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-sm font-bold text-slate-700">{restaurant.averageRating.toFixed(1)}</span>
          <span className="text-xs text-slate-400">({restaurant.totalReviews} avis)</span>
        </div>

        <div className="flex items-center gap-2 overflow-hidden">
          <svg className="w-4 h-4 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
          <span className="text-xs text-slate-500 italic truncate">
            {restaurant.summary || "Bonne ambiance et service correct."}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;
