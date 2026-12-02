import { Link, useLocation } from "react-router-dom";

const NotFound = () => {
  const { pathname } = useLocation();

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-background overflow-hidden px-6">
      {/* Dot-matrix background + purple glow, as in the hero */}
      <div className="absolute inset-0 bg-dot-matrix pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, hsl(263 84% 58% / 0.08) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-2xl animate-fade-in">
        {/* Terminal window */}
        <div
          className="bg-surface border border-border/60 overflow-hidden"
          style={{ boxShadow: "0 0 24px hsl(263 84% 58% / 0.15)" }}
        >
          {/* Title bar */}
          <div className="bg-surface-highest px-4 py-2 flex items-center justify-between border-b border-border/30">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-cyan/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-terminal-green/40" />
            </div>
            <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
              error.log
            </span>
          </div>

          {/* Terminal output */}
          <div className="p-6 md:p-10 font-mono text-sm md:text-base leading-relaxed md:leading-normal">
            <p className="text-terminal-cyan break-all">
              root@edkhoze:~$ <span className="text-foreground">cd {pathname}</span>
            </p>
            <p className="text-destructive mb-8 break-all">
              bash: cd: {pathname}: No such file or directory
            </p>

            <h1 className="font-sans text-7xl md:text-9xl font-bold text-white tracking-tighter mb-2">
              404
            </h1>
            <p className="font-sans text-xl md:text-2xl text-muted-foreground mb-10">
              Page not found
            </p>

            <Link
              to="/"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-cta text-white font-mono font-bold tracking-tight hover:opacity-90 transition-all"
            >
              <span aria-hidden="true">&gt;</span> Return to Home
            </Link>

            <p className="mt-10 text-muted-foreground/60 text-xs">
              <span className="text-terminal-green">// exit code 404</span>
              <span className="inline-block w-2 h-4 ml-2 align-middle bg-terminal-cyan animate-pulse" />
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
