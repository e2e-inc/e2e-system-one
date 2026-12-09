import { useEffect, useState } from 'react';

export type Route = '/issues' | '/new' | '/team' | '/settings';

const routes: readonly Route[] = ['/issues', '/new', '/team', '/settings'];

function current(): Route {
  return routes.find((route) => route === location.pathname) ?? '/issues';
}

/** The current route, kept in sync with the address bar and the back button. */
export function useRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(current);
  useEffect(() => {
    const onPop = () => setRoute(current());
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);
  const navigate = (next: Route) => {
    history.pushState(null, '', next);
    setRoute(next);
  };
  return [route, navigate];
}
