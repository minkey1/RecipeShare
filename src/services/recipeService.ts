import { supabase, Recipe, Ingredient, Tag, Profile } from '../lib/supabase';

export type RecipeWithDetails = Recipe & {
  profile: Profile;
  ingredients: Ingredient[];
  tags: Tag[];
  avg_rating: number | null;
  rating_count: number;
  user_rating?: number | null;
};

export type SearchFilters = {
  query?: string;
  difficulty?: string;
  cuisine?: string;
  tags?: string[];
  userId?: string;
  page?: number;
  limit?: number;
};

export const recipeService = {
  async getRecipes(filters: SearchFilters = {}) {
    const { query, difficulty, cuisine, tags, userId, page = 1, limit = 10 } = filters;
    const offset = (page - 1) * limit;

    let dbQuery = supabase
      .from('recipes')
      .select(`
        *,
        profile:profiles(*),
        ingredients(*),
        tags(*)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (query) {
      dbQuery = dbQuery.or(`title.ilike.%${query}%,description.ilike.%${query}%`);
    }

    if (difficulty) {
      dbQuery = dbQuery.eq('difficulty', difficulty);
    }

    if (cuisine) {
      dbQuery = dbQuery.ilike('cuisine', `%${cuisine}%`);
    }

    if (userId) {
      dbQuery = dbQuery.eq('user_id', userId);
    }

    const { data: recipes, error, count } = await dbQuery;

    if (error) throw error;

    let filteredRecipes = recipes || [];

    if (tags && tags.length > 0) {
      filteredRecipes = filteredRecipes.filter((recipe: any) => {
        const recipeTags = recipe.tags.map((t: Tag) => t.name.toLowerCase());
        return tags.some(tag => recipeTags.includes(tag.toLowerCase()));
      });
    }

    const recipesWithRatings = await Promise.all(
      filteredRecipes.map(async (recipe: any) => {
        const { data: ratings } = await supabase
          .from('ratings')
          .select('score')
          .eq('recipe_id', recipe.id);

        const avgRating = ratings && ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length
          : null;

        return {
          ...recipe,
          avg_rating: avgRating,
          rating_count: ratings?.length || 0,
        };
      })
    );

    return {
      recipes: recipesWithRatings,
      total: count || 0,
      page,
      limit,
    };
  },

  async getRecipeById(id: string, userId?: string) {
    const { data: recipe, error } = await supabase
      .from('recipes')
      .select(`
        *,
        profile:profiles(*),
        ingredients(*),
        tags(*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!recipe) return null;

    const { data: ratings } = await supabase
      .from('ratings')
      .select('score, user_id')
      .eq('recipe_id', id);

    const avgRating = ratings && ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length
      : null;

    const userRating = userId && ratings
      ? ratings.find(r => r.user_id === userId)?.score
      : null;

    return {
      ...recipe,
      avg_rating: avgRating,
      rating_count: ratings?.length || 0,
      user_rating: userRating,
    };
  },

  async createRecipe(recipeData: {
    title: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    cuisine: string;
    cooking_time: number;
    image_url?: string;
    ingredients: { name: string; quantity: string }[];
    tags: string[];
  }, userId: string) {
    const { data: recipe, error: recipeError } = await supabase
      .from('recipes')
      .insert({
        user_id: userId,
        title: recipeData.title,
        description: recipeData.description,
        difficulty: recipeData.difficulty,
        cuisine: recipeData.cuisine,
        cooking_time: recipeData.cooking_time,
        image_url: recipeData.image_url,
      })
      .select()
      .single();

    if (recipeError) {
      console.error('Recipe insert error:', recipeError);
      throw recipeError;
    }

    if (recipeData.ingredients.length > 0) {
      const ingredients = recipeData.ingredients.map((ing, index) => ({
        recipe_id: recipe.id,
        name: ing.name,
        quantity: ing.quantity,
        order_index: index,
      }));

      const { error: ingredientsError } = await supabase
        .from('ingredients')
        .insert(ingredients);

      if (ingredientsError) throw ingredientsError;
    }

    if (recipeData.tags.length > 0) {
      const tags = recipeData.tags.map(tag => ({
        recipe_id: recipe.id,
        name: tag.trim(),
      }));

      const { error: tagsError } = await supabase
        .from('tags')
        .insert(tags);

      if (tagsError) throw tagsError;
    }

    return recipe;
  },

  async updateRecipe(
    id: string,
    recipeData: {
      title: string;
      description: string;
      difficulty: 'easy' | 'medium' | 'hard';
      cuisine: string;
      cooking_time: number;
      image_url?: string;
      ingredients: { name: string; quantity: string }[];
      tags: string[];
    }
  ) {
    const { error: recipeError } = await supabase
      .from('recipes')
      .update({
        title: recipeData.title,
        description: recipeData.description,
        difficulty: recipeData.difficulty,
        cuisine: recipeData.cuisine,
        cooking_time: recipeData.cooking_time,
        image_url: recipeData.image_url,
      })
      .eq('id', id);

    if (recipeError) throw recipeError;

    await supabase.from('ingredients').delete().eq('recipe_id', id);
    await supabase.from('tags').delete().eq('recipe_id', id);

    if (recipeData.ingredients.length > 0) {
      const ingredients = recipeData.ingredients.map((ing, index) => ({
        recipe_id: id,
        name: ing.name,
        quantity: ing.quantity,
        order_index: index,
      }));

      const { error: ingredientsError } = await supabase
        .from('ingredients')
        .insert(ingredients);

      if (ingredientsError) throw ingredientsError;
    }

    if (recipeData.tags.length > 0) {
      const tags = recipeData.tags.map(tag => ({
        recipe_id: id,
        name: tag.trim(),
      }));

      const { error: tagsError } = await supabase
        .from('tags')
        .insert(tags);

      if (tagsError) throw tagsError;
    }
  },

  async deleteRecipe(id: string) {
    const { error } = await supabase
      .from('recipes')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async rateRecipe(recipeId: string, userId: string, score: number) {
    const { error } = await supabase
      .from('ratings')
      .upsert({
        recipe_id: recipeId,
        user_id: userId,
        score,
      }, {
        onConflict: 'recipe_id,user_id',
      });

    if (error) throw error;
  },

  async getFollowingRecipes(userId: string, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const { data: follows } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId);

    if (!follows || follows.length === 0) {
      return { recipes: [], total: 0, page, limit };
    }

    const followingIds = follows.map(f => f.following_id);

    const { data: recipes, error, count } = await supabase
      .from('recipes')
      .select(`
        *,
        profile:profiles(*),
        ingredients(*),
        tags(*)
      `, { count: 'exact' })
      .in('user_id', followingIds)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const recipesWithRatings = await Promise.all(
      (recipes || []).map(async (recipe: any) => {
        const { data: ratings } = await supabase
          .from('ratings')
          .select('score')
          .eq('recipe_id', recipe.id);

        const avgRating = ratings && ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length
          : null;

        return {
          ...recipe,
          avg_rating: avgRating,
          rating_count: ratings?.length || 0,
        };
      })
    );

    return {
      recipes: recipesWithRatings,
      total: count || 0,
      page,
      limit,
    };
  },
};
