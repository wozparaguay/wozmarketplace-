import { Link } from 'react-router';
import { Button } from '@/app/components/ui/button';
import { Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">Página no encontrada</p>
      <Link to="/">
        <Button>
          <Home className="w-4 h-4 mr-2" />
          Volver al inicio
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
