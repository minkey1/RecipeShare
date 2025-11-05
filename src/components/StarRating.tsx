import { Star } from 'lucide-react';

type StarRatingProps = {
  rating: number;
  onRate?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
};

export function StarRating({ rating, onRate, size = 'md', readonly = false }: StarRatingProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  const handleClick = (index: number) => {
    if (!readonly && onRate) {
      onRate(index + 1);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, index) => (
        <button
          key={index}
          onClick={() => handleClick(index)}
          disabled={readonly}
          className={`transition-all ${!readonly && 'hover:scale-110 cursor-pointer'} ${readonly && 'cursor-default'}`}
        >
          <Star
            className={`${sizeClasses[size]} ${
              index < rating
                ? 'fill-amber-400 text-amber-400'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  );
}