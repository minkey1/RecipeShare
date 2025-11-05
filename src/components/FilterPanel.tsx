import { Filter, X } from 'lucide-react';
import { useState } from 'react';

type FilterPanelProps = {
  difficulty: string;
  cuisine: string;
  tags: string[];
  onDifficultyChange: (value: string) => void;
  onCuisineChange: (value: string) => void;
  onTagsChange: (tags: string[]) => void;
  onApply: () => void;
  onClear: () => void;
};

const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard'];
const POPULAR_TAGS = ['vegetarian', 'vegan', 'gluten-free', 'dessert', 'spicy', 'healthy', 'quick', 'comfort-food'];

export function FilterPanel({
  difficulty,
  cuisine,
  tags,
  onDifficultyChange,
  onCuisineChange,
  onTagsChange,
  onApply,
  onClear,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [availableTags, setAvailableTags] = useState<string[]>(POPULAR_TAGS);
  const [tagInput, setTagInput] = useState('');

  const hasActiveFilters = difficulty || cuisine || tags.length > 0;

  const toggleTag = (tag: string) => {
    if (tags.includes(tag)) {
      // deselect: remove from selected tags
      onTagsChange(tags.filter(t => t !== tag));
      // if this tag was added dynamically (not in POPULAR_TAGS), remove it from available list
      if (!POPULAR_TAGS.includes(tag)) {
        setAvailableTags(prev => prev.filter(t => t !== tag));
      }
    } else {
      // select: add to selected tags
      onTagsChange([...tags, tag]);
    }
  };

  const addTag = (raw: string) => {
    const value = raw.trim().toLowerCase();
    if (!value) return;
    // If tag already exists in availableTags, just ensure it's selected
    if (availableTags.includes(value)) {
      if (!tags.includes(value)) onTagsChange([...tags, value]);
    } else {
      // add to available tags and select it
      setAvailableTags(prev => [...prev, value]);
      onTagsChange([...tags, value]);
    }
    setTagInput('');
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-5 py-3.5 border-2 rounded-xl font-medium transition-all ${
          hasActiveFilters
            ? 'bg-orange-500 text-white border-orange-500 hover:bg-orange-600'
            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
        }`}
      >
        <Filter className="w-5 h-5" />
        Filters
        {hasActiveFilters && (
          <span className="ml-1 px-2 py-0.5 bg-white text-orange-600 rounded-full text-xs font-bold">
            {(difficulty ? 1 : 0) + (cuisine ? 1 : 0) + tags.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-20 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-lg text-gray-900">Filters</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty
                </label>
                <div className="flex gap-2">
                  {DIFFICULTY_OPTIONS.map((option) => (
                    <button
                      key={option}
                      onClick={() => onDifficultyChange(difficulty === option ? '' : option)}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                        difficulty === option
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cuisine
                </label>
                <input
                  type="text"
                  value={cuisine}
                  onChange={(e) => onCuisineChange(e.target.value)}
                  placeholder="e.g., Italian, Indian..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags
                </label>
                <div className="mb-3 flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag(tagInput);
                      }
                    }}
                    placeholder="Add tag and press Enter"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <button
                    onClick={() => addTag(tagInput)}
                    className="px-3 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {availableTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        tags.includes(tag)
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6 pt-5 border-t border-gray-200">
              <button
                onClick={() => {
                  onClear();
                  setAvailableTags(POPULAR_TAGS);
                  setTagInput('');
                  setIsOpen(false);
                }}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => {
                  onApply();
                  setIsOpen(false);
                }}
                className="flex-1 px-4 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}