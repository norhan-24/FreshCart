import { FaSpinner } from "react-icons/fa6";

export default function Loading({
  size = 36,
  height = "min-h-[250px]",
}: {
  size?: number;
  height?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`flex items-center justify-center ${height}`}
    >
      <FaSpinner
        size={size}
        className="animate-spin text-green-600"
      />
    </div>
  );
}