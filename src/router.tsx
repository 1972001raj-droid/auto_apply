import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Dashboard } from '@/pages/Dashboard';
import { ProfileVault } from '@/pages/ProfileVault';
import { Resumes } from '@/pages/Resumes';
import { NaukriJobs } from '@/pages/NaukriJobs';
import { ApplicationPackPage } from '@/pages/ApplicationPack';
import { FollowUps } from '@/pages/FollowUps';
import { Settings } from '@/pages/Settings';
import { Privacy } from '@/pages/Privacy';

export const AppRouter: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/profile" element={<ProfileVault />} />
        <Route path="/resumes" element={<Resumes />} />
        <Route path="/jobs" element={<NaukriJobs />} />
        <Route path="/pack" element={<ApplicationPackPage />} />
        <Route path="/followups" element={<FollowUps />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Layout>
  );
};
