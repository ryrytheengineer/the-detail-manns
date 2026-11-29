import { Action } from "@/components/Action";

export default function NotFound() {
  return (
    <section className="gutter flex min-h-[80svh] flex-col justify-end bg-ink pb-16 pt-40">
      <h1 className="display display-hero text-paper">This page is not here.</h1>
      <p className="mt-6 max-w-[40ch] text-[1.0625rem] text-silver">
        The link may be old. The homepage has everything.
      </p>
      <Action href="/" className="mt-8 self-start">
        Go to the homepage
      </Action>
    </section>
  );
}
