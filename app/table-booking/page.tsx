import { notFound } from "next/navigation";

/** This route always 404s, so there is no instant navigation to validate. */
export const instant = false;

/**
 * Out of scope for this build: the link is kept in the navigation, but the
 * route deliberately resolves to the 404 page.
 */
export default function ExcludedRoute(): never {
  notFound();
}
