/**
 * Umami analytics (https://umami.is). The tracking script is loaded in index.html and only
 * reports on the live domain. Most events are declared in markup with `data-umami-event`
 * attributes; use trackEvent() for events that aren't a plain click, such as a form submit.
 */
type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

/** Record a custom event. Does nothing if the script is blocked or hasn't loaded. */
export function trackEvent(name: string, data?: EventData) {
  window.umami?.track(name, data);
}
