/** The house mark: a flame (lumbre), painted as one flat shape with a lime heart. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16.6 2.5c1.2 4.4-1.3 6.6-3.6 9.1-2.4 2.6-4.9 5.3-4.9 9.3 0 4.9 3.6 8.6 8.2 8.6s8.1-3.4 8.1-8.2c0-3.8-1.9-6.3-3.5-8.1.2 2.1-.4 3.8-1.8 4.6.6-5.6-.6-11.3-2.5-15.3z" fill="currentColor" />
      <path d="M16.1 17.4c-1.9 2-3.4 3.6-3.4 5.8 0 2.1 1.5 3.6 3.4 3.6s3.3-1.4 3.3-3.4c0-1.8-1-3.2-2.1-4.1-.2 1-.7 1.6-1.4 1.9.4-1.2.4-2.6.2-3.8z" fill="var(--lime, #a9d63f)" />
    </svg>
  );
}
