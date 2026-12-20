import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { methods } from "./methods";

export function CopyAction({ install = false }: { install?: boolean }) {
  const [message, setMessage] = useState("");
  const timer = useRef<number>(undefined);
  const attempt = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const label = install ? "Copy install command" : "Copy prompt";

  async function copy(button: HTMLButtonElement) {
    const code = button.parentElement?.querySelector("code:not([aria-hidden=true])");
    if (!code) return;
    const request = ++attempt.current;
    window.clearTimeout(timer.current);
    let copied = false;
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
      copied = true;
    } catch {
      if (button.isConnected && request === attempt.current)
        window.getSelection()?.selectAllChildren(code);
    }
    if (!button.isConnected || request !== attempt.current) return;
    setMessage(copied ? "Copied" : "Select and copy");
    timer.current = window.setTimeout(() => setMessage(""), 1600);
  }

  return (
    <button
      className="copy"
      type="button"
      aria-label={label}
      title={label}
      data-copied={message === "Copied" ? "" : undefined}
      onClick={(event) => void copy(event.currentTarget)}
    >
      <Icon name="copy" size={install ? 20 : 18} />
      <Icon name="Check" size={install ? 20 : 18} stroke={install ? 1.8 : 1.6} />
      <span className="feedback" role="status">
        {message}
      </span>
    </button>
  );
}

export function Installer() {
  const [active, setActive] = useState(methods[0]);
  const live = typeof document !== "undefined";
  return (
    <div id="install" className="install-box live-install" role="group" aria-label="Install skills">
      {!live && (
        <div className="installer-fallback" role="radiogroup" aria-label="Installation method">
          <div className="fallback-methods">
            {methods.map(({ name }, index) => (
              <label key={name}>
                <input type="radio" name="method" value={index} defaultChecked={index === 0} />
                {name}
              </label>
            ))}
          </div>
          {methods.map(({ hint }, index) => (
            <p key={index} className="fallback-hint" data-method={index}>
              {hint}
            </p>
          ))}
        </div>
      )}
      <div className="installer">
        <div className="tabs" role="group" aria-label="Installation method">
          {methods.map((method) => (
            <button
              key={method.name}
              aria-label={`Install with ${method.name}`}
              aria-pressed={method === active}
              onClick={() => setActive(method)}
            >
              {method.name}
            </button>
          ))}
        </div>
        <div className="snippet">
          <div className="commands" role="status" aria-atomic="true">
            {methods.map((method, index) => (
              <code
                key={method.name}
                data-method={index}
                data-active={method === active ? "true" : undefined}
                aria-hidden={live && method !== active ? true : undefined}
              >
                {method.command}
              </code>
            ))}
          </div>
          <CopyAction key={active.name} install />
        </div>
      </div>
      <p id="how">{active.hint}</p>
    </div>
  );
}
