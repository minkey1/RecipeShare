import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { RecipeFormPage } from './pages/RecipeFormPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthPage } from './pages/AuthPage';
import { FollowingPage } from './pages/FollowingPage';

function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const renderPage = () => {
    if (currentPage === 'home') {
      return <HomePage onNavigate={handleNavigate} />;
    }

    if (currentPage === 'following') {
      return <FollowingPage onNavigate={handleNavigate} />;
    }

    if (currentPage === 'login') {
      return <AuthPage mode="login" onNavigate={handleNavigate} />;
    }

    if (currentPage === 'register') {
      return <AuthPage mode="register" onNavigate={handleNavigate} />;
    }

    if (currentPage === 'create-recipe') {
      return <RecipeFormPage onNavigate={handleNavigate} />;
    }

    if (currentPage.startsWith('recipe-')) {
      const recipeId = currentPage.replace('recipe-', '');
      return <RecipeDetailPage recipeId={recipeId} onNavigate={handleNavigate} />;
    }

    if (currentPage.startsWith('edit-recipe-')) {
      const recipeId = currentPage.replace('edit-recipe-', '');
      return <RecipeFormPage recipeId={recipeId} onNavigate={handleNavigate} />;
    }

    if (currentPage.startsWith('profile-')) {
      const userId = currentPage.replace('profile-', '');
      return <ProfilePage userId={userId} onNavigate={handleNavigate} />;
    }

    return <HomePage onNavigate={handleNavigate} />;
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar onNavigate={handleNavigate} currentPage={currentPage} />
        {renderPage()}
      </div>
    </AuthProvider>
  );
}

export default App;
