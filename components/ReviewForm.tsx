
import React, { useState, useRef } from 'react';
import { analyzeReview } from '../services/geminiService';
import { Review, Sentiment } from '../types';

interface ReviewFormProps {
  onCancel: () => void;
  onSubmit: (review: Partial<Review>, restaurantName: string, city: string) => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ onCancel, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [restaurantName, setRestaurantName] = useState('');
  const [city, setCity] = useState('');
  const [comment, setComment] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [reviewImage, setReviewImage] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNext = () => {
    if (!restaurantName || !city) {
      setError('Veuillez remplir le nom et la ville.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!comment) {
      setError('Votre avis ne peut pas être vide.');
      return;
    }
    
    setIsSubmitting(true);
    setError('');

    try {
      const analysis = await analyzeReview(comment);
      
      if (analysis.isHarmful) {
        setError('Désolé, votre avis contient des propos non autorisés. Restez constructif !');
        setIsSubmitting(false);
        return;
      }

      onSubmit({
        userName: pseudo || 'Anonyme',
        originalComment: comment,
        constructiveComment: analysis.constructiveComment,
        rating: analysis.rating,
        sentiment: analysis.sentiment,
        themes: analysis.themes,
        image: reviewImage
      }, restaurantName, city);

    } catch (err) {
      setError("Une erreur est survenue lors de l'analyse.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Partager mon avis</h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 bg-slate-100 p-2 rounded-full">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l18 18"/></svg>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100">
            {error}
          </div>
        )}

        {step === 1 ? (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Restaurant</label>
              <input 
                type="text" 
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                placeholder="Ex: Le Patio"
                className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-green-500 outline-none transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Ville au Gabon</label>
              <select 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-green-500 outline-none transition-all font-medium"
              >
                <option value="">Où se trouve-t-il ?</option>
                <option value="Libreville">Libreville</option>
                <option value="Port-Gentil">Port-Gentil</option>
                <option value="Franceville">Franceville</option>
                <option value="Oyem">Oyem</option>
                <option value="Moanda">Moanda</option>
                <option value="Akanda">Akanda</option>
                <option value="Owendo">Owendo</option>
              </select>
            </div>
            <button 
              onClick={handleNext}
              className="w-full py-5 bg-green-600 text-white font-black rounded-3xl hover:bg-green-700 transition-all shadow-xl shadow-green-100 uppercase tracking-widest"
            >
              Suivant
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Mon expérience</label>
              <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="C'était comment ? Soyez honnête..."
                rows={4}
                className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-green-500 outline-none transition-all resize-none font-medium"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Preuve photo (Manuel)</label>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-200 rounded-3xl p-6 flex flex-col items-center justify-center gap-3 hover:border-green-500 hover:bg-green-50 transition-all group"
              >
                {reviewImage ? (
                  <div className="relative w-full h-32">
                    <img src={reviewImage} className="w-full h-full object-cover rounded-xl" alt="Preview" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                      <span className="text-white font-bold text-xs">Changer la photo</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="bg-slate-100 p-4 rounded-full text-slate-400 transition-transform group-hover:scale-110">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    </div>
                    <span className="text-sm font-bold text-slate-500">Ajouter une photo manuellement</span>
                    <span className="text-[10px] text-slate-400 font-medium">Prenez une photo en direct ou choisissez-la</span>
                  </>
                )}
              </button>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Pseudo (Optionnel)</label>
              <input 
                type="text" 
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
                placeholder="Ex: GourmetG2"
                className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-green-500 outline-none transition-all font-medium"
              />
            </div>

            <div className="flex gap-4 pt-2">
              <button 
                onClick={() => setStep(1)}
                className="flex-1 py-4 bg-slate-50 text-slate-500 font-black rounded-3xl hover:bg-slate-100 transition-all uppercase tracking-widest text-xs"
              >
                Retour
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-[2] py-4 bg-yellow-400 text-green-900 font-black rounded-3xl hover:bg-yellow-500 transition-all shadow-xl shadow-yellow-100 disabled:opacity-50 flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
              >
                {isSubmitting ? 'Analyse IA...' : 'Publier mon avis'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewForm;
