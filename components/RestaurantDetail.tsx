
import React, { useRef } from 'react';
import { Restaurant, Review } from '../types';

interface RestaurantDetailProps {
  restaurant: Restaurant;
  reviews: Review[];
  onBack: () => void;
  isAdmin?: boolean;
  onUpdateImage?: (url: string) => void;
}

const RestaurantDetail: React.FC<RestaurantDetailProps> = ({ restaurant, reviews, onBack, isAdmin, onUpdateImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleManualUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpdateImage) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdateImage(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-24 animate-in fade-in duration-500">
      <button 
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-slate-500 font-medium hover:text-green-600 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
        Retour à la liste
      </button>

      {/* Input de fichier caché pour la modification manuelle */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleManualUpload} 
        accept="image/*" 
        className="hidden" 
      />

      <div className="relative h-64 sm:h-96 w-full rounded-[2.5rem] overflow-hidden mb-8 shadow-2xl group">
        <img src={restaurant.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={restaurant.name} />
        
        {/* Overlay dégradé */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex items-end p-8">
          <div className="flex-1">
            <h1 className="text-3xl sm:text-5xl font-black text-white mb-2 leading-tight tracking-tight">{restaurant.name}</h1>
            <p className="text-white/80 flex items-center gap-2 font-medium">
              <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              {restaurant.city}, Gabon
            </p>
          </div>
          
          {/* Bouton de modification manuelle de la photo de profil */}
          <div className="absolute top-6 right-6">
            <button 
              onClick={triggerFilePicker}
              className="bg-white/90 backdrop-blur-md text-slate-900 hover:bg-white p-4 rounded-3xl shadow-2xl transition-all hover:scale-110 active:scale-95 border-2 border-white flex items-center gap-3 px-6 group/btn"
              title="Changer manuellement la photo du restaurant"
            >
              <div className="bg-green-600 p-2 rounded-xl text-white group-hover/btn:rotate-12 transition-transform">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              </div>
              <span className="font-black text-sm uppercase tracking-wider">Modifier la photo</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="md:col-span-2 space-y-8">
          <section className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full translate-x-16 -translate-y-16 opacity-50"></div>
            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3 relative z-10">
              <span className="bg-green-600 p-2.5 rounded-xl text-white shadow-lg shadow-green-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
              </span>
              L'avis global de l'IA
            </h2>
            <div className="relative z-10">
              <p className="text-slate-600 leading-relaxed text-lg italic bg-slate-50 p-6 rounded-2xl border-l-4 border-green-500">
                "{restaurant.summary}"
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-800 mb-6 px-2">Avis récents</h2>
            <div className="space-y-6">
              {reviews.length > 0 ? (
                reviews.map(review => (
                  <div key={review.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold uppercase">
                          {review.userName.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-800">{review.userName}</span>
                      </div>
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <svg key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-slate-200 fill-current'}`} viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                      {review.image && (
                        <div className="w-full sm:w-40 h-40 rounded-2xl overflow-hidden border border-slate-100 shrink-0 shadow-sm">
                          <img src={review.image} className="w-full h-full object-cover" alt="Preuve photo client" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-slate-600 mb-4 leading-relaxed">{review.constructiveComment}</p>
                        <div className="flex flex-wrap gap-2">
                          {review.themes.map(theme => (
                            <span key={theme} className="text-[10px] px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-100 uppercase font-black tracking-widest">
                              {theme}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 bg-white rounded-[2rem] border-2 border-dashed border-slate-200 text-slate-400">
                  <svg className="w-12 h-12 mx-auto mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                  Soyez le premier à donner votre avis !
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-[2rem] p-8 text-white shadow-2xl shadow-green-200 relative overflow-hidden">
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
            <p className="text-green-100 text-xs font-black mb-1 uppercase tracking-[0.2em]">Note Globale</p>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-6xl font-black">{restaurant.averageRating.toFixed(1)}</span>
              <span className="text-green-200 font-bold">/ 5</span>
            </div>
            <div className="h-2 bg-black/20 rounded-full mb-4">
              <div 
                className="h-full bg-yellow-400 rounded-full" 
                style={{ width: `${(restaurant.averageRating / 5) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
            <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/></svg>
              Points forts
            </h3>
            <div className="space-y-2">
              {restaurant.topStrengths.map((s, i) => (
                <div key={i} className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-bold border border-green-100 w-full">
                  <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                  {s}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Axe d'amélioration
            </h3>
            <ul className="space-y-3">
              {restaurant.improvementAreas.map((imp, i) => (
                <li key={i} className="text-xs text-slate-300 bg-white/5 p-3 rounded-xl border border-white/10 flex items-center gap-3">
                   <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0"></span>
                  {imp}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetail;
