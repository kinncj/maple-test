// AppLayout — 3-column flex layout
// Left: 220px fixed, Right: 280px fixed, Center: flex-grow
// Each pane is wrapped in GlassPanel

import React from 'react'
import GlassPanel from './shared/GlassPanel'
import LeftPane from './LeftPane/LeftPane'
import CenterPane from './CenterPane/CenterPane'
import CalendarWidget from './RightPane/CalendarWidget'
import { AppStoreProvider } from '@/hooks/AppStoreContext'

export default function AppLayout() {
  return (
    <AppStoreProvider>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'stretch',
          minHeight: '100vh',
          padding: '16px',
          gap: '12px',
          boxSizing: 'border-box',
        }}
      >
        {/* Left pane — 220px */}
        <GlassPanel
          style={{
            width: 220,
            flexShrink: 0,
            padding: 0,
            overflowY: 'auto',
          }}
        >
          <LeftPane />
        </GlassPanel>

        {/* Center pane — flex-grow */}
        <GlassPanel style={{ flex: 1, minWidth: 0, padding: 0, overflowY: 'auto' }}>
          <CenterPane />
        </GlassPanel>

        {/* Right pane — 280px */}
        <GlassPanel
          style={{
            width: 280,
            flexShrink: 0,
            padding: 0,
            overflowY: 'auto',
          }}
        >
          <CalendarWidget />
        </GlassPanel>
      </div>
    </AppStoreProvider>
  )
}
