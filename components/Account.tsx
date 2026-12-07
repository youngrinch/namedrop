"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/account";
import type { Game } from "@/lib/store";

export function Account({ game, close }: { game: Game; close: () => void }) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (sentTo) {
        const { error } = await supabase.auth.verifyOtp({ email: sentTo, token: token.trim(), type: "email" });
        if (error) throw error;
        close();
      } else {
        const address = email.trim().toLowerCase();
        const { error } = await supabase.auth.signInWithOtp({ email: address });
        if (error) throw error;
        setSentTo(address);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase || busy) return;
    setBusy(true);
    const { error } = await supabase.auth.signOut({ scope: "local" });
    setBusy(false);
    if (error) setMessage(error.message);
    else close();
  }

  return (
    <div className="sheet-wrap" role="dialog" aria-modal="true" aria-labelledby="account-title"
      onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
      <div className="sheet">
        <h2 id="account-title">{game.user ? "Your account" : "Sync your picks"}</h2>
        {game.user ? (
          <>
            <p>Signed in as {game.user.email}.</p>
            <div className="row">
              <button className="small" autoFocus onClick={close}>Close</button>
              <button className="small" disabled={busy || game.sync.saving} onClick={signOut}>Sign out</button>
            </div>
          </>
        ) : (
          <form className="account-form" onSubmit={submit}>
            <p>{sentTo ? `Enter the one-time code sent to ${sentTo}.` : "Sign in with the same email on your phone and laptop to keep your history in sync."}</p>
            {sentTo ? (
              <label key="code">Email code
                <input autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}" required value={token} onChange={(event) => setToken(event.target.value)} />
              </label>
            ) : (
              <label key="email">Email
                <input autoFocus autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
            )}
            <div className="row wrap">
              <button type="button" className="small" onClick={close}>Close</button>
              {sentTo && <button type="button" className="small" onClick={() => { setSentTo(""); setToken(""); setMessage(""); }}>Start over</button>}
              <button className="save" disabled={busy} type="submit">{sentTo ? "Sign in" : "Email me a code"}</button>
            </div>
          </form>
        )}
        {message && <p className="account-status" role="alert">{message}</p>}
      </div>
    </div>
  );
}
