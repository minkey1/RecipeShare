import { useState, useEffect } from 'react';
import { Loader2, Users } from 'lucide-react';
import { RecipeCard } from '../components/RecipeCard';
import { recipeService, RecipeWithDetails } from '../services/recipeService';
import { useAuth } from '../contexts/AuthContext';

type FollowingPageProps = {
  onNavigate: (page: string) => void;
};

export function FollowingPage({ onNavigate }: FollowingPageProps) {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState<RecipeWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (user) {
      loadRecipes();
    }
  }, [user, page]);

  const loadRecipes = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const result = await recipeService.getFollowingRecipes(user.id, page, 12);
      if (page === 1) {
        setRecipes(result.recipes);
      } else {
        setRecipes([...recipes, ...result.recipes]);
      }
      setTotal(result.total);
    } catch (error) {
      console.error('Error loading following recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Please sign in to see recipes from people you follow</p>
          <button
            onClick={() => onNavigate('login')}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Users className="w-12 h-12 text-orange-500" />
            <h1 className="text-5xl font-bold text-gray-900">Following Feed</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover recipes from people you follow
          </p>
        </div>

        {loading && page === 1 ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-xl text-gray-500 mb-2">No recipes yet</p>
            <p className="text-gray-400 mb-6">Follow other users to see their recipes here</p>
            <button
              onClick={() => onNavigate('home')}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
            >
              Explore Recipes
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onClick={() => onNavigate(`recipe-${recipe.id}`)}
                />
              ))}
            </div>

            {recipes.length < total && (
              <div className="flex justify-center">
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={loading}
                  className="px-8 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
