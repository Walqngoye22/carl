
import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import RestaurantCard from './components/RestaurantCard';
import ReviewForm from './components/ReviewForm';
import RestaurantDetail from './components/RestaurantDetail';
import { Restaurant, Review } from './types';
import { generateRestaurantSummary } from './services/geminiService';

const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    id: '1',
    name: 'Le Patio',
    city: 'Libreville',
    averageRating: 4.5,
    totalReviews: 127,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000',
    topStrengths: ['Service rapide', 'Cadre magnifique', 'Saveurs locales'],
    improvementAreas: ['Parking limité aux heures de pointe'],
    summary: "Une valeur sûre de la capitale pour les déjeuners d'affaires dans un cadre verdoyant."
  },
  {
    id: '2',
    name: 'Chez Wou',
    city: 'Libreville',
    averageRating: 4.2,
    totalReviews: 89,
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=1000',
    topStrengths: ['Cuisine authentique', 'Bon rapport qualité-prix'],
    improvementAreas: ['Temps d\'attente le weekend'],
    summary: 'Le rendez-vous incontournable pour découvrir la richesse de la gastronomie asiatique à Libreville.'
  },
  {
    id: '3',
    name: 'La Dolce Vita',
    city: 'Port-Gentil',
    averageRating: 4.8,
    totalReviews: 45,
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1000',
    topStrengths: ['Accueil chaleureux', 'Produits frais'],
    improvementAreas: ['Carte un peu courte'],
    summary: "Un voyage culinaire en Italie depuis les côtes de Port-Gentil."
  }
];

const App: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(INITIAL_RESTAURANTS);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<'about' | 'contact' | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('admin')) {
      setIsAdmin(true);
    }
  }, []);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter(r => {
      const matchSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.city.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCity = selectedCity ? r.city === selectedCity : true;
      return matchSearch && matchCity;
    });
  }, [restaurants, searchQuery, selectedCity]);

  const selectedRestaurant = useMemo(() => 
    restaurants.find(r => r.id === selectedRestaurantId), 
  [restaurants, selectedRestaurantId]);

  const restaurantReviews = useMemo(() => 
    reviews.filter(rev => rev.restaurantId === selectedRestaurantId), 
  [reviews, selectedRestaurantId]);

  const handleUpdateImage = (restaurantId: string, newImageUrl: string) => {
    setRestaurants(prev => prev.map(r => r.id === restaurantId ? { ...r, image: newImageUrl } : r));
  };

  const handleAddReview = async (newReviewData: Partial<Review>, restaurantName: string, city: string) => {
    let targetRestaurant = restaurants.find(r => r.name.toLowerCase() === restaurantName.toLowerCase());
    
    if (!targetRestaurant) {
      const newRest: Restaurant = {
        id: Date.now().toString(),
        name: restaurantName,
        city: city,
        averageRating: newReviewData.rating || 3,
        totalReviews: 1,
        image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=1000',
        topStrengths: newReviewData.themes || [],
        improvementAreas: [],
        summary: newReviewData.constructiveComment || ''
      };
      setRestaurants(prev => [...prev, newRest]);
      targetRestaurant = newRest;
    } else {
      setRestaurants(prev => prev.map(r => {
        if (r.id === targetRestaurant?.id) {
          const newTotal = r.totalReviews + 1;
          const newRating = ((r.averageRating * r.totalReviews) + (newReviewData.rating || 0)) / newTotal;
          return { ...r, averageRating: newRating, totalReviews: newTotal };
        }
        return r;
      }));
    }

    const finalReview: Review = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      restaurantId: targetRestaurant.id,
      userName: newReviewData.userName || 'Anonyme',
      originalComment: newReviewData.originalComment || '',
      constructiveComment: newReviewData.constructiveComment || '',
      rating: newReviewData.rating || 3,
      sentiment: newReviewData.sentiment as any,
      themes: newReviewData.themes || [],
      createdAt: new Date().toISOString()
    };
    
    setReviews(prev => [finalReview, ...prev]);
    setIsFormOpen(false);
    
    const currentRestReviews = [finalReview, ...reviews.filter(rv => rv.restaurantId === targetRestaurant?.id)];
    if (currentRestReviews.length >= 3) {
      const texts = currentRestReviews.map(r => r.originalComment);
      const summaryData = await generateRestaurantSummary(texts);
      setRestaurants(prev => prev.map(r => 
        r.id === targetRestaurant?.id ? { 
          ...r, 
          summary: summaryData.summary, 
          topStrengths: summaryData.strengths,
          improvementAreas: summaryData.improvements
        } : r
      ));
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar 
        onGoHome={() => setSelectedRestaurantId(null)} 
        onOpenAbout={() => setInfoModal('about')}
        onOpenContact={() => setInfoModal('contact')}
      />

      <main className="flex-1 bg-slate-50">
        {!selectedRestaurantId ? (
          <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
            <section className="bg-yellow-50 rounded-3xl p-8 text-center border border-yellow-100 shadow-sm overflow-hidden relative">
              <div className="absolute top-0 left-0 w-24 h-24 bg-yellow-200/50 rounded-full -translate-x-12 -translate-y-12"></div>
              <div className="relative z-10">
                <h2 className="text-3xl font-extrabold text-yellow-600 mb-2">Partagez vos expériences</h2>
                <p className="text-yellow-700/80 font-medium mb-8">Ensemble, améliorons la qualité du service au GABON</p>
                
                <button 
                  onClick={() => setIsFormOpen(true)}
                  className="px-8 py-4 bg-yellow-400 text-green-900 font-bold rounded-2xl shadow-xl shadow-yellow-200 hover:scale-105 active:scale-95 transition-all uppercase tracking-wide"
                >
                  Donnez votre avis
                </button>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-slate-900 font-bold text-xl">Rechercher un restaurant</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  <input 
                    type="text" 
                    placeholder="Nom du restaurant ou ville"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
                  />
                </div>
                <div className="sm:w-48 relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  <select 
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-white rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm appearance-none"
                  >
                    <option value="">Toutes les villes</option>
                    <option value="Libreville">Libreville</option>
                    <option value="Port-Gentil">Port-Gentil</option>
                    <option value="Franceville">Franceville</option>
                    <option value="Moanda">Moanda</option>
                    <option value="Owendo">Owendo</option>
                    <option value="Akanda">Akanda</option>
                    <option value="Oyem">Oyem</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4">
              {filteredRestaurants.length > 0 ? (
                filteredRestaurants.map(r => (
                  <RestaurantCard 
                    key={r.id} 
                    restaurant={r} 
                    onClick={setSelectedRestaurantId} 
                  />
                ))
              ) : (
                <div className="py-20 text-center space-y-4">
                  <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  </div>
                  <p className="text-slate-400 font-medium">Aucun restaurant trouvé pour votre recherche.</p>
                  <button 
                    onClick={() => {setSearchQuery(''); setSelectedCity('');}}
                    className="text-green-600 font-bold hover:underline"
                  >
                    Effacer les filtres
                  </button>
                </div>
              )}
            </section>
          </div>
        ) : (
          <RestaurantDetail 
            restaurant={selectedRestaurant!} 
            reviews={restaurantReviews}
            onBack={() => setSelectedRestaurantId(null)}
            isAdmin={isAdmin}
            onUpdateImage={(url) => handleUpdateImage(selectedRestaurant!.id, url)}
          />
        )}
      </main>

      {!selectedRestaurantId && (
        <div className="fixed bottom-6 right-6 sm:hidden z-40">
          <button 
            onClick={() => setIsFormOpen(true)}
            className="w-14 h-14 bg-yellow-400 text-green-900 rounded-full shadow-2xl flex items-center justify-center animate-bounce"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
          </button>
        </div>
      )}

      {isFormOpen && (
        <ReviewForm 
          onCancel={() => setIsFormOpen(false)} 
          onSubmit={handleAddReview}
        />
      )}

      {infoModal && (
        <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-extrabold text-slate-800">
                {infoModal === 'about' ? 'À propos de CTAIT' : 'Contactez-nous'}
              </h2>
              <button onClick={() => setInfoModal(null)} className="text-slate-400 hover:text-slate-600 bg-slate-100 p-2 rounded-full transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l18 18"/></svg>
              </button>
            </div>
            
            <div className="text-slate-600 leading-relaxed space-y-4">
              {infoModal === 'about' ? (
                <>
                  <p className="font-medium text-slate-900">
                    CTAIT est une plateforme technologique innovante conçue pour centraliser et analyser en temps réel la satisfaction des usagers au Gabon.
                  </p>
                  <p>
                    Grâce à un moteur d'intelligence artificielle avancé, nous traduisons les retours d'expérience en indicateurs de performance objectifs. Ce processus garantit une intégrité totale des scores.
                  </p>
                </>
              ) : (
                <div className="flex flex-col items-center py-6 gap-6">
                  <div className="bg-green-100 p-4 rounded-full">
                    <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-slate-800 mb-1">065 27 42 48</p>
                    <p className="text-slate-500 font-medium">Carl Freelance</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="fixed top-20 right-4 z-50 animate-bounce">
          <div className="bg-green-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border-2 border-white uppercase tracking-wider">
            Mode Admin Actif
          </div>
        </div>
      )}

      <footer className="bg-white border-t border-slate-100 py-8 px-4 text-center mt-auto">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="bg-green-600 text-white font-black p-1 rounded select-none">
              CTAIT
            </span>
            <span className="text-slate-400 text-sm">
              © 2026 Gabon - <span className="font-bold">Version BETA</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
