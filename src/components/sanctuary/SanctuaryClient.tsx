'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/ui/Navbar';
import GameHud from '@/components/ui/GameHud';
import ProjectModal from '@/components/ui/ProjectModal';
import ZoneDrawer from '@/components/ui/ZoneDrawer';
import PortfolioDrawer from '@/components/ui/PortfolioDrawer';
import LumaLoader from '@/components/ui/LumaLoader';
import TabTitleAnimator from '@/components/ui/TabTitleAnimator';
import SceneLoader from '@/components/canvas/SceneLoader';

const SoundstageScene = dynamic(() => import('@/components/canvas/SoundstageScene'), {
  ssr: false,
  loading: () => <SceneLoader />,
});

export default function SanctuaryClient() {
  useEffect(() => {
    document.documentElement.classList.add('rx-sanctuary-lock');
    document.body.classList.add('rx-sanctuary-lock');
    return () => {
      document.documentElement.classList.remove('rx-sanctuary-lock');
      document.body.classList.remove('rx-sanctuary-lock');
    };
  }, []);

  return (
    <main
      id="main-content"
      className="relative h-[100dvh] w-full max-w-full overflow-hidden bg-obsidian text-slate-100 select-none"
    >
      <h1 className="sr-only">RenderX Visuals — Interactive 3D Sanctuary</h1>
      <TabTitleAnimator />
      <SoundstageScene />
      <div className="rx-grain" aria-hidden="true" />
      <Navbar />
      <GameHud />
      <PortfolioDrawer />
      <ZoneDrawer />
      <ProjectModal />
      <LumaLoader />
    </main>
  );
}
