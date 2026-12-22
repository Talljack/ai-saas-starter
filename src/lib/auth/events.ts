export const OPEN_AUTH_EVENT = "aetherkit:open-auth";
export const OPEN_COMMAND_EVENT = "aetherkit:open-command";

export interface OpenAuthDetail {
  notice?: string;
}

export function openAuthModal(notice?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<OpenAuthDetail>(OPEN_AUTH_EVENT, {
      detail: { notice },
    }),
  );
}

export function openCommandPalette() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT));
}
