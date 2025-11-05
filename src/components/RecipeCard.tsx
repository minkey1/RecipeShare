import { Clock, Star, User } from 'lucide-react';
import { RecipeWithDetails } from '../services/recipeService';

type RecipeCardProps = {
  recipe: RecipeWithDetails;
  onClick: () => void;
};

export function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100"
    >
      <div className="relative h-56 overflow-hidden bg-gray-100">
        {recipe.image_url ? (
          <img
            src={recipe.image_url}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <User className="w-16 h-16 text-gray-300" />
          </div>
        )}
        <div className="absolute top-3 right-3 bg-white px-3 py-1.5 rounded-full text-sm font-medium shadow-md capitalize">
          {recipe.difficulty}
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors">
          {recipe.title}
        </h3>

        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
          <User className="w-4 h-4" />
          <span className="truncate">{recipe.profile.username}</span>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.cooking_time} min</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Star className={`w-4 h-4 ${recipe.avg_rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
            <span className="font-medium text-gray-700">
              {recipe.avg_rating ? recipe.avg_rating.toFixed(1) : 'N/A'}
            </span>
            <span className="text-gray-400">({recipe.rating_count})</span>
          </div>
        </div>

        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
            {recipe.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="text-xs px-2.5 py-1 bg-orange-50 text-orange-700 rounded-full font-medium"
              >
                {tag.name}
              </span>
            ))}
            {recipe.tags.length > 3 && (
              <span className="text-xs px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full font-medium">
                +{recipe.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
