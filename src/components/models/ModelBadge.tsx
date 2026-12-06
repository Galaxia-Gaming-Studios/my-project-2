import { AI_MODELS } from '@/services';
import type { AIModelId } from '@/types';
import { Badge } from '@/components/ui';

interface ModelBadgeProps {
  modelId?: AIModelId;
  className?: string;
}

export function ModelBadge({ modelId, className = '' }: ModelBadgeProps) {
  const model = AI_MODELS.find((m) => m.id === modelId) ?? AI_MODELS[0];
  return (
    <Badge variant="celeste" className={className}>
      <span className="w-1.5 h-1.5 rounded-full bg-[#111827] dark:bg-[#91E0FC]" />
      {model.shortName}
    </Badge>
  );
}
