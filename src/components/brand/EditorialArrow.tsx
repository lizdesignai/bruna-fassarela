interface ArrowProps {
  className?: string;
}

export function EditorialArrowRight({ className = "h-3.5 w-7" }: ArrowProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M1 7H30" />
      <path d="M24.5 1.5L30.5 7L24.5 12.5" />
    </svg>
  );
}

export function EditorialArrowDown({ className = "h-10 w-4" }: ArrowProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 1V38" />
      <path d="M2.5 32.5L8 38.5L13.5 32.5" />
    </svg>
  );
}
