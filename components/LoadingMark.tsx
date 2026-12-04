import Image from "next/image";

/* Shown while a page or the dashboard session is loading: the WS logo, gently pulsing.
   Stands still for people who turned on "reduce motion". */
export default function LoadingMark() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-paper"
      role="status"
      aria-live="polite"
    >
      <Image
        src="/logo.png"
        alt="WellSpring.AI"
        width={96}
        height={57}
        priority
        className="animate-pulse mix-blend-multiply motion-reduce:animate-none"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}
