import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { RecipeCard } from '../components/RecipeCard';
import { SearchBar } from '../components/SearchBar';
import { FilterPanel } from '../components/FilterPanel';
import { recipeService, RecipeWithDetails, SearchFilters } from '../services/recipeService';

type HomePageProps = {
  onNavigate: (page: string) => void;
};

export function HomePage({ onNavigate }: HomePageProps) {
  const [recipes, setRecipes] = useState<RecipeWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({
    difficulty: '',
    cuisine: '',
    tags: [],
    page: 1,
    limit: 12,
  });
  const [total, setTotal] = useState(0);

  const loadRecipes = async () => {
    setLoading(true);
    try {
      const result = await recipeService.getRecipes({
        ...filters,
        query: searchQuery,
      });
      setRecipes(result.recipes);
      setTotal(result.total);
    } catch (error) {
      console.error('Error loading recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecipes();
  }, [filters]);

  const handleSearch = () => {
    setFilters({ ...filters, page: 1 });
    loadRecipes();
  };

  const handleApplyFilters = () => {
    setFilters({ ...filters, page: 1 });
  };

  const handleClearFilters = () => {
    setFilters({
      difficulty: '',
      cuisine: '',
      tags: [],
      page: 1,
      limit: 12,
    });
    setSearchQuery('');
  };

  const handleLoadMore = () => {
    setFilters({ ...filters, page: filters.page! + 1 });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Discover Delicious Recipes
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Explore thousands of recipes shared by food lovers from around the world
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSearch={handleSearch}
          />
          <FilterPanel
            difficulty={filters.difficulty || ''}
            cuisine={filters.cuisine || ''}
            tags={filters.tags || []}
            onDifficultyChange={(value) => setFilters({ ...filters, difficulty: value })}
            onCuisineChange={(value) => setFilters({ ...filters, cuisine: value })}
            onTagsChange={(tags) => setFilters({ ...filters, tags })}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />
        </div>

        {loading && filters.page === 1 ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-gray-500">No recipes found. Try adjusting your filters.</p>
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
                  onClick={handleLoadMore}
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