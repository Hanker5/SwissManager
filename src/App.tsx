import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage, SetupPage, TournamentPage, StandingsPage } from './pages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/tournament" element={<TournamentPage />} />
        <Route path="/standings" element={<StandingsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
