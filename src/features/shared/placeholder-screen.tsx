import { EmptyState } from "@/components/ui/empty-state";

type PlaceholderScreenProps = {
  description: string;
  title: string;
};

export function PlaceholderScreen({ description, title }: PlaceholderScreenProps) {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-3xl font-semibold text-slate-950">{title}</h2>
        <p className="text-sm leading-6 text-slate-600">
          This route is already part of the protected app shell so the rest of the backend slices
          can land without reworking navigation or auth later.
        </p>
      </div>
      <EmptyState description={description} title={`${title} slice is next`} />
    </section>
  );
}
