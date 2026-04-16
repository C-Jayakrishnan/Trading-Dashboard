import { createBrowserRouter } from 'react-router';
import Root from './pages/Root';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Tasks from './pages/Tasks';
import Settings from './pages/Settings';
import AuthPage from './pages/AuthPage';
import DailyReflectionPrototype from './pages/DailyReflectionPrototype';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Dashboard },
      { path: 'schedule', Component: Schedule },
      { path: 'tasks', Component: Tasks },
      { path: 'settings', Component: Settings },
      { path: 'journal-prototype', Component: DailyReflectionPrototype },
    ],
  },
  {
    path: '/onboarding',
    Component: Onboarding,
  },
  {
    path: '/auth',
    Component: AuthPage,
  },
]);
