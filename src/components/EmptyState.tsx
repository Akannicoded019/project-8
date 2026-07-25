import type { ReactNode } from 'react';
import type { ElementType } from 'react';

interface EmptyStateProps {
  icon?: ElementType;
  title: string;
  message: string;
  action?: ReactNode;
}

export default function EmptyState({ icon: Icon, title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4 text-center">
      {Icon && <Icon size={48} className="text-ink-300 mb-4" />}
      <h3 className="text-lg sm:text-xl font-semibold text-ink-900 mb-2">{title}</h3>
      <p className="text-ink-500 max-w-md mb-6 text-sm sm:text-base">{message}</p>
      {action}
    </div>
  );
}
