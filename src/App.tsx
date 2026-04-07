/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Programmes from './pages/Programmes';
import Portfolios from './pages/Portfolios';
import Forecasts from './pages/Forecasts';
import Intake from './pages/Intake';
import Resources from './pages/Resources';
import Capacity from './pages/Capacity';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import SampleDataGuide from './pages/SampleDataGuide';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          <Route path="programmes" element={<Programmes />} />
          <Route path="portfolios" element={<Portfolios />} />
          <Route path="resources" element={<Resources />} />
          <Route path="capacity" element={<Capacity />} />
          <Route path="forecasts" element={<Forecasts />} />
          <Route path="intake" element={<Intake />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="sample-data" element={<SampleDataGuide />} />
          <Route path="about" element={<div className="p-8">About (Coming Soon)</div>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
