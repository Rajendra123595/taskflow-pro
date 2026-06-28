import { STATUS_STYLES, PRIORITY_STYLES } from '../../constants/task';
import { capitalize } from '../../utils/date';

const Badge = ({ type = 'status', value, className = '' }) => {
  const styles =
    type === 'priority'
      ? PRIORITY_STYLES[value] || PRIORITY_STYLES.low
      : STATUS_STYLES[value] || STATUS_STYLES.pending;

  const label = type === 'priority' ? 'Priority' : 'Status';

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border
        ${styles} ${className}
      `}
      aria-label={`${label}: ${capitalize(value)}`}
    >
      {capitalize(value)}
    </span>
  );
};

export default Badge;
