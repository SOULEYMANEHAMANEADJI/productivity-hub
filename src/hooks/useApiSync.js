import { useEffect, useState } from 'react';
import { ErrorHandler } from '../utils/errorHandler';

export function useApiSync(loadFunction, dependencies = []) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        await loadFunction();
      } catch (err) {
        setError(err);
        ErrorHandler.handle(err, 'Chargement des données');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, dependencies);

  return { loading, error };
}

