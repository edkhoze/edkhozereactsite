/// <reference types="vite/client" />

interface Window {
  chatbase: {
    (command: string, ...args: unknown[]): void;
    (command: 'identify', data: { token: string }): void;
    (command: 'getState'): string;
    q?: unknown[][];
  };
}
