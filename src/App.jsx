import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Pomodoro from './pages/Pomodoro';
import Todo from './pages/Todo';
import Notes from './pages/Notes';
import Habits from './pages/Habits';
import TimeTracker from './pages/TimeTracker';

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="pomodoro" element={<Pomodoro />} />
          <Route path="todo" element={<Todo />} />
          <Route path="notes" element={<Notes />} />
          <Route path="habits" element={<Habits />} />
          <Route path="timetracker" element={<TimeTracker />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

