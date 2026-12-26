import { useCallback, useEffect, useState } from 'react';
import { request } from '../../api/client.js';

export function useReports(date) {
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    // Ignores a slow response for a date the user has already moved away from.
    let isOutdated = false;

    setError('');
    request(`/reports?date=${date}`)
      .then((data) => !isOutdated && setReports(data))
      .catch((loadError) => {
        if (!isOutdated) {
          setReports(null);
          setError(loadError.message);
        }
      });

    return () => {
      isOutdated = true;
    };
  }, [date, version]);

  return { reports, error, reload };
}
