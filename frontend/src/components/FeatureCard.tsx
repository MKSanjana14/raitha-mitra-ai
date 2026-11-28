import type { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  highlight?: boolean;
}

export function FeatureCard({ title, description, icon: Icon, highlight = false }: FeatureCardProps) {
  return (
    <article
      className={`flex h-full flex-col rounded-2xl border p-6 transition-all duration-200 hover:shadow-md ${
        highlight
          ? 'border-[#22C55E]/50 bg-[#DCFCE7]/40'
          : 'border-[#E5EDE5] bg-white hover:border-[#22C55E]/50'
      }`}
    >
      <div
        className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${
          highlight ? 'bg-[#166534] text-white' : 'bg-[#DCFCE7] text-[#166534]'
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-[#172B1F] sm:text-lg">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[#647067]">{description}</p>
    </article>
  );
}
