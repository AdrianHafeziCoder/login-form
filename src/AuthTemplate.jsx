import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import "./AuthTemplate.css";

/* ---------- Regex validation ---------- */
const RX = {
  name: /^[\p{L}\s]{3,30}$/u,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]{8,}$/,
};

const check = (f, v, all) => {
  if (!v) return "This field is required";
  if (f === "name" && !RX.name.test(v.trim()))
    return "Name must be 3 to 30 letters";
  if (f === "email" && !RX.email.test(v)) return "Enter a valid email address";
  if (f === "password" && !RX.password.test(v))
    return "At least 8 characters with an uppercase letter, a lowercase letter and a number";
  if (f === "confirm" && v !== all.password) return "Passwords do not match";
  return "";
};

const META = {
  name: ["Full name", "text", "name"],
  email: ["Email", "email", "email"],
  password: ["Password", "password", "current-password"],
  confirm: ["Confirm password", "password", "new-password"],
};
const FIELDS = {
  login: ["email", "password"],
  register: ["name", "email", "password", "confirm"],
};

export default function AuthTemplate() {
  const [mode, setMode] = useState("login");
  const [vals, setVals] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [touched, setTouched] = useState({});
  const [ok, setOk] = useState(false);

  const root = useRef(null);
  const card = useRef(null);
  const wave = useRef(null);
  const path = useRef(null);
  const canvas = useRef(null);
  const busy = useRef(false);

  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, () => ({
        x: Math.random() * 100,
        y: Math.random() * 65,
        s: Math.random() * 2 + 0.6,
        d: Math.random() * 5,
      })),
    [],
  );

  const fields = FIELDS[mode];
  const errors = Object.fromEntries(
    fields.map((f) => [f, check(f, vals[f], vals)]),
  );

  /* ---------- Soft live rain (canvas) ---------- */
  useEffect(() => {
    const c = canvas.current;
    const ctx = c.getContext("2d");
    let w, h, drops, raf;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const init = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(220, Math.floor(w / 6));
      drops = Array.from({ length: n }, () => spawn(true));
    };
    const spawn = (anywhere) => ({
      x: Math.random() * (w + 100) - 50,
      y: anywhere ? Math.random() * h : -20,
      l: 8 + Math.random() * 14,
      v: 7 + Math.random() * 7,
      a: 0.08 + Math.random() * 0.2,
    });
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const d of drops) {
        ctx.strokeStyle = `rgba(165,180,252,${d.a})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.l * 0.18, d.y + d.l);
        ctx.stroke();
        d.y += d.v;
        d.x -= d.v * 0.18;
        if (d.y > h) Object.assign(d, spawn(false));
      }
      raf = requestAnimationFrame(tick);
    };
    init();
    if (!reduce) tick();
    addEventListener("resize", init);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", init);
    };
  }, []);

  /* ---------- Intro + corner tilt (desktop only) ---------- */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".moon", {
        opacity: 0,
        y: 30,
        duration: 2.2,
        ease: "power2.out",
      });
      gsap.from(".trees use", {
        yPercent: 8,
        opacity: 0,
        duration: 1.6,
        stagger: 0.08,
        ease: "power3.out",
      });
      gsap.from(card.current, {
        y: 40,
        opacity: 0,
        scale: 0.95,
        duration: 1.1,
        delay: 0.3,
        ease: "power3.out",
      });
    }, root);

    const el = card.current;
    const desktop = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1024px)",
    );
    const move = (e) => {
      if (!desktop.matches) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 .. 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, {
        rotateY: px * 16,
        rotateX: -py * 16,
        z: -20,
        duration: 0.5,
        ease: "power2.out",
        overwrite: "auto",
      });
    };
    const leave = () =>
      gsap.to(el, {
        rotateX: 0,
        rotateY: 0,
        z: 0,
        duration: 0.8,
        ease: "elastic.out(1,0.6)",
        overwrite: "auto",
      });
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      ctx.revert();
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, []);

  /* ---------- Fields entrance on mode change ---------- */
  useEffect(() => {
    gsap.fromTo(
      ".field, .submit",
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.07,
        delay: 0.25,
        ease: "power2.out",
      },
    );
  }, [mode]);

  /* ---------- Wavy switch ---------- */
  const switchMode = (next) => {
    if (next === mode || busy.current) return;
    busy.current = true;
    const st = { front: -30 };
    const draw = (dir) => {
      const p = [];
      for (let y = 0; y <= 100; y += 4)
        p.push(
          `${(st.front + Math.sin(y * 0.13 + st.front * 0.15) * 9).toFixed(1)} ${y}`,
        );
      const edge = dir === "in" ? -10 : 110;
      path.current.setAttribute(
        "d",
        `M${edge} 0 L${p.join(" L")} L${edge} 100Z`,
      );
    };
    gsap.set(wave.current, { display: "block" });
    draw("in");
    gsap.to(st, {
      front: 130,
      duration: 0.7,
      ease: "power2.in",
      onUpdate: () => draw("in"),
      onComplete: () => {
        setMode(next);
        setTouched({});
        setOk(false);
        st.front = -30;
        draw("out");
        gsap.to(st, {
          front: 130,
          duration: 0.8,
          ease: "power2.out",
          onUpdate: () => draw("out"),
          onComplete: () => {
            gsap.set(wave.current, { display: "none" });
            busy.current = false;
          },
        });
      },
    });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(fields.map((f) => [f, true])));
    if (fields.some((f) => errors[f])) {
      gsap.fromTo(
        ".form",
        { x: -8 },
        { x: 0, duration: 0.6, ease: "elastic.out(1,0.3)" },
      );
      return;
    }
    setOk(true);
    gsap.fromTo(
      ".ok",
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" },
    );
    // TODO: call your API here -> mode === "login" ? login(vals) : register(vals)
  };

  return (
    <main className="auth" ref={root}>
      {/* Sky */}
      <div className="stars" aria-hidden="true">
        {stars.map((s, i) => (
          <i
            key={i}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              animationDelay: `${s.d}s`,
            }}
          />
        ))}
      </div>
      <div className="moon" aria-hidden="true" />

      {/* Cypress trees */}
      <svg
        className="trees"
        viewBox="0 0 1600 600"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <defs>
          <symbol id="cy" viewBox="0 0 100 300" preserveAspectRatio="none">
            <path
              fill="currentColor"
              d="M50 0C66 50 82 130 70 220c-3 40-8 60-8 80H38c0-20-5-40-8-80C18 130 34 50 50 0Z"
            />
          </symbol>
        </defs>
        {[
          [-20, 120, 150, 480, "#0d1030"],
          [90, 220, 120, 380, "#0b0d28"],
          [190, 150, 140, 450, "#10123a"],
          [300, 300, 100, 300, "#0a0c24"],
          [1180, 290, 100, 310, "#0a0c24"],
          [1290, 140, 150, 460, "#10123a"],
          [1400, 230, 120, 370, "#0b0d28"],
          [1500, 110, 160, 490, "#0d1030"],
        ].map(([x, y, w, h, c], i) => (
          <use
            key={i}
            href="#cy"
            x={x}
            y={y}
            width={w}
            height={h}
            style={{ color: c }}
          />
        ))}
      </svg>
      <div className="mist" aria-hidden="true" />
      <canvas className="rain" ref={canvas} aria-hidden="true" />

      {/* Card */}
      <section className="stage">
        <div className="card" ref={card}>
          <div className="tabs" data-mode={mode} role="tablist">
            <span className="tabs__pill" />
            <button
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => switchMode("login")}
            >
              Log in
            </button>
            <button
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => switchMode("register")}
            >
              Sign up
            </button>
          </div>

          <form className="form" onSubmit={onSubmit} noValidate>
            {fields.map((f) => {
              const [label, type, auto] = META[f];
              const err = touched[f] && errors[f];
              return (
                <label
                  className={`field${err ? " field--err" : ""}`}
                  key={`${mode}-${f}`}
                >
                  <input
                    type={type}
                    placeholder=" "
                    dir="ltr"
                    autoComplete={
                      f === "password" && mode === "register"
                        ? "new-password"
                        : auto
                    }
                    value={vals[f]}
                    onChange={(e) => setVals({ ...vals, [f]: e.target.value })}
                    onBlur={() => setTouched({ ...touched, [f]: true })}
                    aria-invalid={!!err}
                  />
                  <span>{label}</span>
                  {err && <small role="alert">{errors[f]}</small>}
                </label>
              );
            })}
            <button className="submit" type="submit">
              {mode === "login" ? "Log in" : "Create account"}
            </button>
            {ok && (
              <p className="ok">
                {mode === "login"
                  ? "Logged in successfully"
                  : "Account created"}
              </p>
            )}
          </form>

          <svg
            className="wave"
            ref={wave}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="wg" x1="0" x2="1">
                <stop offset="0" stopColor="#4f46e5" />
                <stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            <path ref={path} fill="url(#wg)" />
          </svg>
        </div>
      </section>
    </main>
  );
}
