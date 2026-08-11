import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RepX — Workout Tracker',
    short_name: 'RepX',
    description: 'Track workouts, progressive overload, and PRs',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#0a0a0f',
    theme_color: '#6c5ce7',
    icons: [
      { src: '/icon', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon', sizes: '512x512', type: 'image/png' },
    ],
  }
}
