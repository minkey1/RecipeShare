import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, User, CreditCard as Edit2, Trash2, ChefHat, Loader2, ArrowLeft } from 'lucide-react';
import { recipeService, RecipeWithDetails } from '../services/recipeService';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../contexts/AuthContext';

export function RecipeDetailPage() {
  const { id: recipeId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState<RecipeWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    loadRecipe();
  }, [recipeId]);

  const loadRecipe = async () => {
    setLoading(true);
    try {
      const data = await recipeService.getRecipeById(recipeId, user?.id);
      setRecipe(data);
      if (data?.user_rating) {
        setRating(data.user_rating);
      }
    } catch (error) {
      console.error('Error loading recipe:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRate = async (score: number) => {
    if (!user || !recipe) return;

    setSubmittingRating(true);
    try {
      await recipeService.rateRecipe(recipe.id, user.id, score);
      setRating(score);
      await loadRecipe();
    } catch (error) {
      console.error('Error rating recipe:', error);
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleDelete = async () => {
    if (!recipe || !window.confirm('Are you sure you want to delete this recipe?')) return;

    try {
      await recipeService.deleteRecipe(recipe.id);
      navigate('/');
    } catch (error) {
      console.error('Error deleting recipe:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Recipe not found</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === recipe.user_id;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Recipes
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="relative h-96 bg-gray-200">
            {recipe.image_url ? (
              <img
                src={recipe.image_url}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-amber-100">
                <ChefHat className="w-24 h-24 text-orange-300" />
              </div>
            )}
            <div className="absolute top-6 right-6 bg-white px-4 py-2 rounded-full font-semibold shadow-lg capitalize">
              {recipe.difficulty}
            </div>
          </div>

          <div className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">{recipe.title}</h1>
                <button
                  onClick={() => navigate(`/profile/${recipe.user_id}`)}
                  className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span className="font-medium">{recipe.profile.username}</span>
                </button>
              </div>

              {isOwner && (
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/recipes/${recipe.id}/edit`)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-6 mb-8 pb-8 border-b border-gray-200">
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-5 h-5" />
                <span className="font-medium">{recipe.cooking_time} minutes</span>
              </div>

              <div className="flex items-center gap-3">
                <StarRating rating={Math.round(recipe.avg_rating || 0)} readonly size="md" />
                <span className="font-semibold text-gray-900">
                  {recipe.avg_rating ? recipe.avg_rating.toFixed(1) : 'N/A'}
                </span>
                <span className="text-gray-500">({recipe.rating_count} ratings)</span>
              </div>

              {recipe.cuisine && (
                <div className="px-4 py-1.5 bg-orange-100 text-orange-700 rounded-full font-medium">
                  {recipe.cuisine}
                </div>
              )}
            </div>

            {user && !isOwner && (
              <div className="mb-8 p-6 bg-amber-50 rounded-xl border border-amber-200">
                <p className="font-medium text-gray-900 mb-3">Rate this recipe:</p>
                <div className="flex items-center gap-4">
                  <StarRating
                    rating={rating}
                    onRate={handleRate}
                    size="lg"
                  />
                  {submittingRating && (
                    <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />
                  )}
                </div>
              </div>
            )}

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Ingredients</h2>
              <div className="bg-gray-50 rounded-xl p-6">
                <ul className="space-y-3">
                  {recipe.ingredients
                    .sort((a, b) => a.order_index - b.order_index)
                    .map((ingredient) => (
                      <li key={ingredient.id} className="flex items-start gap-3">
                        <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-gray-700">
                          <span className="font-medium">{ingredient.quantity}</span> {ingredient.name}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Instructions</h2>
              <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
                {recipe.description}
              </div>
            </div>

            {recipe.tags && recipe.tags.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {recipe.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="px-4 py-2 bg-orange-100 text-orange-700 rounded-full font-medium"
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
