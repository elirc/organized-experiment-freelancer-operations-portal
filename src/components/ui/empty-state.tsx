import { Card } from "@/components/ui/card";

type EmptyStateProps = {
  description: string;
  title: string;
};

export function EmptyState({ description, title }: EmptyStateProps) {
  return (
    <Card className="flex min-h-52 flex-col items-center justify-center border-dashed bg-white/80 p-8 text-center">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">{description}</p>
    </Card>
  );
}
