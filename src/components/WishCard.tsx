import { Calendar, User } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Wish } from '../lib/api';

interface WishCardProps {
  wish: Wish;
  index: number;
}

export function WishCard({ wish, index }: WishCardProps) {
  const formattedDate = new Date(wish.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
    >
      {wish.photo_url && (
        <div className="h-48 overflow-hidden">
          <img
            src={wish.photo_url}
            alt="Wish photo"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">
            {wish.name}
          </h3>
        </div>

        <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
          {wish.message}
        </p>

        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <Calendar className="w-4 h-4" />
          <time dateTime={wish.created_at}>{formattedDate}</time>
        </div>
      </div>
    </motion.div>
  );
}
