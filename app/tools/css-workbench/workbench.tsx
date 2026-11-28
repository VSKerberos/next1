"use client";

import { useState, type CSSProperties } from "react";

type Effect = "radius" | "shadow" | "gradient" | "glow";
type CopyOutputProps = {
  value: string;
  label: string;
  disabled?: boolean;
  buttonLabel?: string;
};

const effects: { id: Effect; label: string }[] = [
  { id: "radius", label: "Border radius" },
  { id: "shadow", label: "Box shadow" },
  { id: "gradient", label: "Gradient" },
  { id: "glow", label: "Glow" },
];

const inputClass =
  "mt-2 w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/20";
const panelClass =
  "rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7";
const labelClass = "block text-sm font-medium text-slate-200";

export function CopyOutput({
  value,
  label,
  disabled = false,
  buttonLabel = "Copy CSS",
}: CopyOutputProps) {
  const [message, setMessage] = useState("");

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Copied to clipboard.");
    } catch (error) {
      console.error(`Could not copy ${label} to the clipboard.`, error);
      setMessage(`Copy failed. Select and copy the ${label.toLowerCase()} above.`);
    }
  }

  return (
    <div>
      <label className={labelClass}>
        {label}
        <textarea
          aria-label={label}
          className={`${inputClass} min-h-20 resize-y font-mono text-xs leading-relaxed`}
          readOnly
          value={value}
          onFocus={event => event.currentTarget.select()}
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copyValue}
          disabled={disabled}
          className="rounded-lg border border-cyan-200/20 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-300/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {buttonLabel}
        </button>
        <span aria-live="polite" className="text-xs text-slate-400">
          {message}
        </span>
      </div>
    </div>
  );
}

function RangeField({
  label,
  min,
  max,
  value,
  unit = "px",
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className={labelClass}>
      <span className="flex items-center justify-between gap-3">
        {label}
        <output className="font-mono text-xs text-slate-400">
          {value}
          {unit}
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={event => onChange(Number(event.target.value))}
        className="mt-3 w-full accent-cyan-300"
      />
    </label>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={labelClass}>
      {label}
      <span className="mt-2 flex items-center gap-3 rounded-lg border border-white/10 bg-slate-950/70 p-2">
        <input
          type="color"
          value={value}
          onChange={event => onChange(event.target.value)}
          className="size-9 cursor-pointer rounded border-0 bg-transparent"
        />
        <span className="font-mono text-sm uppercase text-slate-300">
          {value}
        </span>
      </span>
    </label>
  );
}

function hexWithAlpha(hex: string, opacity: number) {
  const alpha = Math.round((opacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${alpha}`;
}

function relativeLuminance(hex: string) {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)
    ?.map(channel => parseInt(channel, 16) / 255);
  if (!channels || channels.length !== 3 || channels.some(Number.isNaN)) {
    return 0;
  }

  const [red, green, blue] = channels.map(channel =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground: string, background: string) {
  const luminances = [
    relativeLuminance(foreground),
    relativeLuminance(background),
  ].sort((a, b) => b - a);
  return (luminances[0] + 0.05) / (luminances[1] + 0.05);
}

function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
}) {
  return (
    <label htmlFor={id} className={labelClass}>
      {label}
      <input
        id={id}
        type="number"
        min={min}
        step="any"
        value={value}
        onChange={event => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

export default function CssWorkbench() {
  const [effect, setEffect] = useState<Effect>("radius");
  const [radius, setRadius] = useState([48, 18, 48, 18]);
  const [shadowX, setShadowX] = useState(0);
  const [shadowY, setShadowY] = useState(12);
  const [shadowBlur, setShadowBlur] = useState(24);
  const [shadowSpread, setShadowSpread] = useState(0);
  const [shadowColor, setShadowColor] = useState("#000000");
  const [shadowOpacity, setShadowOpacity] = useState(35);
  const [inset, setInset] = useState(false);
  const [gradientAngle, setGradientAngle] = useState(135);
  const [gradientStart, setGradientStart] = useState("#22D3EE");
  const [gradientEnd, setGradientEnd] = useState("#8B5CF6");
  const [glowColor, setGlowColor] = useState("#22D3EE");
  const [glowBlur, setGlowBlur] = useState(28);
  const [glowSpread, setGlowSpread] = useState(2);
  const [glowOpacity, setGlowOpacity] = useState(65);
  const [foreground, setForeground] = useState("#FFFFFF");
  const [background, setBackground] = useState("#0B0E14");
  const [conversion, setConversion] = useState<"px-rem" | "rem-px">("px-rem");
  const [conversionValue, setConversionValue] = useState("24");
  const [rootSize, setRootSize] = useState("16");
  const [minFontSize, setMinFontSize] = useState("16");
  const [maxFontSize, setMaxFontSize] = useState("24");
  const [minViewport, setMinViewport] = useState("320");
  const [maxViewport, setMaxViewport] = useState("1280");

  let effectCss: string;
  let previewStyle: CSSProperties;
  switch (effect) {
    case "radius": {
      const value = radius.map(size => `${size}px`).join(" ");
      effectCss = `border-radius: ${value};`;
      previewStyle = { borderRadius: value };
      break;
    }
    case "shadow": {
      const value = `${inset ? "inset " : ""}${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px ${hexWithAlpha(shadowColor, shadowOpacity)}`;
      effectCss = `box-shadow: ${value};`;
      previewStyle = { boxShadow: value };
      break;
    }
    case "gradient": {
      const value = `linear-gradient(${gradientAngle}deg, ${gradientStart}, ${gradientEnd})`;
      effectCss = `background: ${value};`;
      previewStyle = { background: value };
      break;
    }
    case "glow": {
      const value = `0 0 ${glowBlur}px ${glowSpread}px ${hexWithAlpha(glowColor, glowOpacity)}`;
      effectCss = `box-shadow: ${value};`;
      previewStyle = { boxShadow: value };
      break;
    }
  }

  const ratio = contrastRatio(foreground, background);
  const baseSize = Number(rootSize);
  const inputValue = Number(conversionValue);
  const convertedValue =
    conversionValue.trim() !== "" &&
    rootSize.trim() !== "" &&
    Number.isFinite(baseSize) &&
    baseSize > 0 &&
    Number.isFinite(inputValue) &&
    inputValue >= 0
      ? conversion === "px-rem"
        ? `${Number((inputValue / baseSize).toFixed(4))}rem`
        : `${Number((inputValue * baseSize).toFixed(4))}px`
      : null;

  const minFont = Number(minFontSize);
  const maxFont = Number(maxFontSize);
  const viewportMin = Number(minViewport);
  const viewportMax = Number(maxViewport);
  const clampInputsValid =
    [minFontSize, maxFontSize, minViewport, maxViewport].every(
      value => value.trim() !== "",
    ) &&
    [minFont, maxFont, viewportMin, viewportMax].every(Number.isFinite) &&
    minFont > 0 &&
    maxFont >= minFont &&
    viewportMin > 0 &&
    viewportMax > viewportMin;
  let clampCss: string | null = null;
  if (clampInputsValid) {
    const slope = ((maxFont - minFont) / (viewportMax - viewportMin)) * 100;
    const intercept = minFont - (slope * viewportMin) / 100;
    clampCss = `font-size: clamp(${minFont}px, calc(${Number(intercept.toFixed(2))}px + ${Number(slope.toFixed(2))}vw), ${maxFont}px);`;
  }

  return (
    <div className="space-y-8">
      <section id="css-generators" className={panelClass}>
        <div className="mb-6">
          <h2 className="text-2xl font-semibold">CSS effect generator</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Adjust the controls, preview the result, and copy the CSS.
          </p>
        </div>
        <div
          aria-label="CSS effect"
          className="mb-6 flex flex-wrap gap-2"
          role="group"
        >
          {effects.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={effect === item.id}
              onClick={() => setEffect(item.id)}
              className={`rounded-full border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/50 ${
                effect === item.id
                  ? "border-cyan-200/40 bg-cyan-300/10 text-cyan-100"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            {effect === "radius" && (
              <div className="grid gap-4 sm:grid-cols-2">
                {radius.map((value, index) => {
                  const cornerNames = [
                    "Top left",
                    "Top right",
                    "Bottom right",
                    "Bottom left",
                  ];
                  return (
                    <RangeField
                      key={cornerNames[index]}
                      label={`${cornerNames[index]} radius`}
                      min={0}
                      max={100}
                      value={value}
                      onChange={nextValue =>
                        setRadius(previous =>
                          previous.map((corner, cornerIndex) =>
                            cornerIndex === index ? nextValue : corner,
                          ),
                        )
                      }
                    />
                  );
                })}
              </div>
            )}
            {effect === "shadow" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <RangeField label="Horizontal offset" min={-40} max={40} value={shadowX} onChange={setShadowX} />
                  <RangeField label="Vertical offset" min={-40} max={40} value={shadowY} onChange={setShadowY} />
                  <RangeField label="Blur" min={0} max={80} value={shadowBlur} onChange={setShadowBlur} />
                  <RangeField label="Spread" min={-20} max={40} value={shadowSpread} onChange={setShadowSpread} />
                  <RangeField label="Opacity" min={0} max={100} value={shadowOpacity} unit="%" onChange={setShadowOpacity} />
                </div>
                <ColorField label="Shadow color" value={shadowColor} onChange={setShadowColor} />
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" checked={inset} onChange={event => setInset(event.target.checked)} className="accent-cyan-300" />
                  Inset shadow
                </label>
              </>
            )}
            {effect === "gradient" && (
              <div className="space-y-5">
                <RangeField label="Angle" min={0} max={360} value={gradientAngle} unit="deg" onChange={setGradientAngle} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <ColorField label="Start color" value={gradientStart} onChange={setGradientStart} />
                  <ColorField label="End color" value={gradientEnd} onChange={setGradientEnd} />
                </div>
              </div>
            )}
            {effect === "glow" && (
              <div className="space-y-5">
                <ColorField label="Glow color" value={glowColor} onChange={setGlowColor} />
                <RangeField label="Blur" min={0} max={80} value={glowBlur} onChange={setGlowBlur} />
                <RangeField label="Spread" min={0} max={40} value={glowSpread} onChange={setGlowSpread} />
                <RangeField label="Opacity" min={0} max={100} value={glowOpacity} unit="%" onChange={setGlowOpacity} />
              </div>
            )}
            <CopyOutput value={effectCss} label="Generated CSS" />
          </div>
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-white/10 bg-slate-950/60 p-8">
            <div
              aria-label="Live CSS preview"
              className="grid size-44 place-items-center border border-white/10 bg-slate-800 text-sm font-medium text-white"
              style={previewStyle}
            >
              Preview
            </div>
          </div>
        </div>
      </section>

      <section id="contrast" className={panelClass}>
        <h2 className="text-2xl font-semibold">WCAG color contrast</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Check contrast ratios for normal and large text against WCAG AA and
          AAA thresholds. Large text is at least 24px regular or 18.66px bold.
        </p>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <ColorField label="Text color" value={foreground} onChange={setForeground} />
            <ColorField label="Background color" value={background} onChange={setBackground} />
            <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4 sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Contrast ratio
              </p>
              <p className="mt-2 font-mono text-3xl font-semibold text-white">
                {ratio.toFixed(2)}:1
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <p>
                  Normal text:{" "}
                  <span className={ratio >= 4.5 ? "text-emerald-300" : "text-rose-300"}>
                    {ratio >= 4.5 ? "AA pass" : "AA fail"}
                  </span>
                </p>
                <p>
                  Large text:{" "}
                  <span className={ratio >= 3 ? "text-emerald-300" : "text-rose-300"}>
                    {ratio >= 3 ? "AA pass" : "AA fail"}
                  </span>
                </p>
                <p>
                  Normal text:{" "}
                  <span className={ratio >= 7 ? "text-emerald-300" : "text-rose-300"}>
                    {ratio >= 7 ? "AAA pass" : "AAA fail"}
                  </span>
                </p>
                <p>
                  Large text:{" "}
                  <span className={ratio >= 4.5 ? "text-emerald-300" : "text-rose-300"}>
                    {ratio >= 4.5 ? "AAA pass" : "AAA fail"}
                  </span>
                </p>
              </div>
            </div>
          </div>
          <div
            className="flex min-h-48 flex-col justify-center rounded-xl p-6"
            style={{ backgroundColor: background, color: foreground }}
          >
            <p className="text-2xl font-semibold">Accessible text preview</p>
            <p className="mt-2 text-sm">
              This is a sample of normal-sized text using the selected colors.
            </p>
          </div>
        </div>
      </section>

      <section id="responsive-sizing" className={panelClass}>
        <h2 className="text-2xl font-semibold">Responsive sizing</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Convert px and rem values or create a fluid font size with
          <code className="mx-1 rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-slate-200">
            clamp()
          </code>
          .
        </p>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-white/10 bg-slate-950/40 p-4 sm:p-5">
            <h3 className="font-semibold text-slate-100">px / rem converter</h3>
            <label className={labelClass}>
              Conversion
              <select
                value={conversion}
                onChange={event =>
                  setConversion(
                    event.target.value === "rem-px" ? "rem-px" : "px-rem",
                  )
                }
                className={inputClass}
              >
                <option value="px-rem">px to rem</option>
                <option value="rem-px">rem to px</option>
              </select>
            </label>
            <NumberField id="conversion-value" label={conversion === "px-rem" ? "Pixels" : "Rem"} value={conversionValue} onChange={setConversionValue} />
            <NumberField id="root-size" label="Root font size (px)" value={rootSize} onChange={setRootSize} min={1} />
            <p aria-live="polite" className="rounded-lg bg-white/[0.04] p-3 font-mono text-sm text-cyan-100">
              {convertedValue ?? "Enter non-negative values and a root size greater than zero."}
            </p>
          </div>
          <div className="space-y-4 rounded-xl border border-white/10 bg-slate-950/40 p-4 sm:p-5">
            <h3 className="font-semibold text-slate-100">clamp() calculator</h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Set the smallest and largest font sizes and viewport widths. The
              generated value scales between those bounds.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField id="min-font-size" label="Minimum font size (px)" value={minFontSize} onChange={setMinFontSize} min={0.01} />
              <NumberField id="max-font-size" label="Maximum font size (px)" value={maxFontSize} onChange={setMaxFontSize} min={0.01} />
              <NumberField id="min-viewport" label="Minimum viewport (px)" value={minViewport} onChange={setMinViewport} min={1} />
              <NumberField id="max-viewport" label="Maximum viewport (px)" value={maxViewport} onChange={setMaxViewport} min={1} />
            </div>
            <CopyOutput
              value={clampCss ?? ""}
              label="Generated clamp() CSS"
              disabled={!clampCss}
            />
            {!clampCss && (
              <p role="alert" className="text-xs text-rose-300">
                Maximum font size must be at least the minimum, and maximum
                viewport width must be greater than the minimum.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
