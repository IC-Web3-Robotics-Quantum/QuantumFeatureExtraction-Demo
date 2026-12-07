/**
 * @file guidedFlow.js
 * Single source of truth for the presentation order, shared by the on-screen
 * Back/Next stepper and the control board's rear Back/Next buttons, so both
 * always move through the same story.
 */

export const GUIDED_ROUTES = Object.freeze([
  { path: '/challenge', label: 'Challenge' },
  { path: '/limit', label: 'The limit' },
  { path: '/method', label: 'Method' },
  { path: '/features', label: 'Features' },
  { path: '/results', label: 'Results' },
]);

// Screens outside the stepper, with where Back/Next lead from them.
const EXTRA_STEPS = Object.freeze({
  '/': { back: '/', next: '/experience' },
  '/experience': { back: '/', next: '/challenge' },
  // Method hands off to the experiment run scene, which then opens Features.
  '/experiment': { back: '/method', next: '/features' },
  '/lab': { back: '/results', next: '/lab' },
});

export function guidedIndex(pathname) {
  return GUIDED_ROUTES.findIndex(({ path }) => path === pathname);
}

export function previousPath(pathname) {
  const index = guidedIndex(pathname);
  if (index > 0) return GUIDED_ROUTES[index - 1].path;
  if (index === 0) return '/experience';
  return EXTRA_STEPS[pathname]?.back ?? '/experience';
}

export function nextPath(pathname) {
  if (pathname === '/method') return '/experiment';
  const index = guidedIndex(pathname);
  if (index >= 0) return index < GUIDED_ROUTES.length - 1 ? GUIDED_ROUTES[index + 1].path : '/lab';
  return EXTRA_STEPS[pathname]?.next ?? '/experience';
}
