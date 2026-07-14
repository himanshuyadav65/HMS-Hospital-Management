import React from 'react';
import { Star } from 'lucide-react';

const ReviewStars = ({ rating, setRating, size = 18, interactive = false }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center space-x-1">
      {stars.map((star) => {
        const fill = star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600';
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && setRating && setRating(star)}
            className={`${interactive ? 'hover:scale-110 transition-transform cursor-pointer' : 'cursor-default'}`}
          >
            <Star size={size} className={fill} />
          </button>
        );
      })}
    </div>
  );
};

export default ReviewStars;
