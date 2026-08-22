import { STATUS_META } from '../../utils/status';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META.pendente;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
