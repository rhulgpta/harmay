"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";

const label = "light block text-xs uppercase tracking-wide text-[#767676]";
const field = "light mt-1 block w-full rounded-none border-0 border-b border-black bg-transparent pb-2 text-lg outline-none focus:border-b-2";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="flex w-full max-w-sm flex-col gap-7 text-left">
      <label className={label}>
        id
        <input name="user" required autoComplete="username" autoCapitalize="none" className={field} />
      </label>
      <label className={label}>
        password
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      <p role="alert" className="light min-h-5 text-sm text-[#c2410c]">
        {state.error}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="te-btn-outline light h-12 cursor-pointer rounded-xl px-8 text-xl disabled:cursor-wait disabled:opacity-50"
      >
        {pending ? "checking" : "log in"}
      </button>
    </form>
  );
}
