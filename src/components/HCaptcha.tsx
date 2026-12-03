import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

/**
 * hCaptcha "I am human" checkbox, loaded only when `load` becomes true (when the visitor starts
 * filling in the form), so the third-party script stays off the page for everyone else.
 * A small hand-written loader rather than a package: it's all the form needs.
 */

type HCaptchaApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
};

declare global {
  interface Window {
    hcaptcha?: HCaptchaApi;
    __onHCaptchaLoad?: () => void;
  }
}

const SCRIPT_URL =
  "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=__onHCaptchaLoad";

let scriptPromise: Promise<HCaptchaApi> | null = null;

function loadScript(): Promise<HCaptchaApi> {
  scriptPromise ??= new Promise((resolve, reject) => {
    window.__onHCaptchaLoad = () => resolve(window.hcaptcha!);
    const s = document.createElement("script");
    s.src = SCRIPT_URL;
    s.async = true;
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("hCaptcha failed to load"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export type HCaptchaHandle = { reset: () => void };

type Props = {
  siteKey: string;
  load: boolean;
  onVerify: (token: string) => void;
  onExpire: () => void;
};

/** Below this width the normal widget (303px) doesn't fit, so use the compact one (164px). */
const COMPACT_BELOW = 310;

const HCaptcha = forwardRef<HCaptchaHandle, Props>(({ siteKey, load, onVerify, onExpire }, ref) => {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [failed, setFailed] = useState(false);
  // Keep the latest callbacks without re-rendering the widget when they change.
  const callbacks = useRef({ onVerify, onExpire });
  useEffect(() => {
    callbacks.current = { onVerify, onExpire };
  });

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetId.current !== null) window.hcaptcha?.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    if (!load || widgetId.current !== null) return;
    let cancelled = false;
    loadScript()
      .then((api) => {
        if (cancelled || !box.current || widgetId.current !== null) return;
        widgetId.current = api.render(box.current, {
          sitekey: siteKey,
          theme: "dark",
          size: box.current.clientWidth < COMPACT_BELOW ? "compact" : "normal",
          callback: (token: string) => callbacks.current.onVerify(token),
          "expired-callback": () => callbacks.current.onExpire(),
          "error-callback": () => callbacks.current.onExpire(),
        });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [load, siteKey]);

  return (
    <div>
      <div ref={box} data-testid="hcaptcha" />
      {!load && (
        <p className="font-mono text-[11px] text-muted-foreground">
          // a quick "I am human" check appears when you start typing
        </p>
      )}
      {failed && (
        <p className="font-mono text-[11px] text-destructive">
          // the spam check couldn't load: please email me directly instead
        </p>
      )}
    </div>
  );
});
HCaptcha.displayName = "HCaptcha";

export default HCaptcha;
