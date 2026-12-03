export default function StatusBadge({ status }) {
    return (
        <span className="whitespace-nowrap rounded-full bg-gray-100 px-3 py-1 text-sm">
            {status}
        </span>
    );
}