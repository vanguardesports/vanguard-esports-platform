export default function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <div className="section-title"><div className="eyebrow"><i />{eyebrow}</div><h2>{title}</h2>{description && <p>{description}</p>}</div>;
}
