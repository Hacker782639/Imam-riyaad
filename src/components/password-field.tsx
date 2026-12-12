"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export function PasswordField({ label = "Password", isNew = false }: { label?: string; isNew?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor="password" className="label">{label}</label>
      <div className="relative">
        <input id="password" name="password" type={show ? "text" : "password"} required minLength={isNew ? 8 : undefined}
          autoComplete={isNew ? "new-password" : "current-password"} className="input pr-12" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center text-stone-500">
          {show ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
        </button>
      </div>
      {isNew && <p className="mt-1 text-xs text-stone-600">At least 8 characters.</p>}
    </div>
  );
}
