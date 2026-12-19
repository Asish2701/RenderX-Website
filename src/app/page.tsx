'use client';

import dynamic from 'next/dynamic';
import Navbar from '@/components/ui/Navbar';
import GameHud from '@/components/ui/GameHud';
import ProjectModal from '@/components/ui/ProjectModal';
import ZoneDrawer from '@/components/ui/ZoneDrawer';
import PortfolioDrawer from '@/components/ui/PortfolioDrawer';
import LumaLoader from '@/components/ui/LumaLoader';
import SceneLoader from '@/components/canvas/SceneLoader';

const SoundstageScene = dynamic(() => import('@/components/canvas/SoundstageScene'), {
  ssr: false,
  loading: () => <SceneLoader />,
});

export default function HomePage() {
  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-obsidian text-slate-100 select-none">
      {/* Live Playable 3D RenderX Soundstage */}
      <SoundstageScene />

      {/* Subtle 35mm cinema film-grain glaze */}
      <div className="rx-grain" aria-hidden="true" />

      {/* Top Glassmorphic Nav with Zone Teleports, Portfolio Switch & Audio Mute */}
      <Navbar />

      {/* Playable HUD: Welcome Card, Live Mini-Map, Counters, Contextual Prompts, Touch Pad */}
      <GameHud />

      {/* Busy-Client Scannable Portfolio View (with full Drive Vault) */}
      <PortfolioDrawer />

      {/* Interactive Modals / Drawers */}
      <ZoneDrawer />
      <ProjectModal />

      {/* Cinema Luma Matte Intro & Asset Loader */}
      <LumaLoader />
    </main>
  );
}
