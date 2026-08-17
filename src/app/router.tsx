import { Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from '@/app/app-shell';
import { HomeScreen } from '@/features/home/home-screen';
import { MapScreen } from '@/features/map/map-screen';
import { CamerasScreen } from '@/features/cameras/cameras-screen';
import { ActivityScreen } from '@/features/activity/activity-screen';
import { DriversScreen } from '@/features/drivers/drivers-screen';

export function Router() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomeScreen />} />
        <Route path="map" element={<MapScreen />} />
        <Route path="cameras" element={<CamerasScreen />} />
        <Route path="activity" element={<ActivityScreen />} />
        <Route path="drivers" element={<DriversScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
