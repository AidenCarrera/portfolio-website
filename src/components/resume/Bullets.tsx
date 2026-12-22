export default function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2.5 pl-5 text-slate-300 marker:text-brand">
      {items.map((item) => (
        <li key={item} className="pl-1.5 leading-relaxed">
          {item}
        </li>
      ))}
    </ul>
  );
}
