import { useEffect, useState } from 'react';
import { Cake, Plus, Loader2, PartyPopper } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { WishCard } from './components/WishCard';
import { WishFormModal } from './components/WishFormModal';
import { DarkModeToggle } from './components/DarkModeToggle';
import { getWishes, addWish, type Wish } from './lib/api';

function App() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadWishes = async () => {
    try {
      setIsLoading(true);
      const data = await getWishes();
      setWishes(data);
    } catch (error) {
      console.error('Failed to load wishes:', error);
      toast.error('Failed to load wishes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWishes();
  }, []);

  const triggerConfetti = () => {
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 9999,
    };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function fire(particleRatio: number, opts: any) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });

    fire(0.2, {
      spread: 60,
    });

    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  };

  const handleAddWish = async (data: { name: string; message: string; photo_url?: string }) => {
    try {
      await addWish(data);
      await loadWishes();
      triggerConfetti();
      toast.success('Wish added successfully!', {
        icon: '🎉',
        duration: 3000,
      });
    } catch (error) {
      console.error('Failed to add wish:', error);
      toast.error('Failed to add wish. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
      <Toaster
        position="bottom-right"
        toastOptions={{
          className: '',
          style: {
            background: 'var(--toast-bg)',
            color: 'var(--toast-color)',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <nav className="fixed top-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎉</span>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Birthday Wishes Portal
              </h1>
            </div>
            <DarkModeToggle />
          </div>
        </div>
      </nav>

      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12 space-y-4">
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <PartyPopper className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-gray-100">
                Birthday Wishes
              </h2>
              <PartyPopper className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Send your love and blessings below!
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Add a Wish
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin" />
              <p className="mt-4 text-gray-600 dark:text-gray-300">Loading wishes...</p>
            </div>
          ) : wishes.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                <Cake className="w-10 h-10 text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                No wishes yet
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Be the first to post a birthday wish!
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Plus className="w-5 h-5" />
                Add First Wish
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishes.map((wish, index) => (
                <WishCard key={wish.id} wish={wish} index={index} />
              ))}
            </div>
          )}
        </div>
      </main>

      <WishFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddWish}
      />
    </div>
  );
}

export default App;
