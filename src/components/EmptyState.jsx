export default function EmptyState({ title, description, index = 'B / 001' }) {
  return <div className="empty-state"><span className="empty-index">{index}</span><span className="empty-cross">＋</span><h3>{title}</h3><p>{description}</p></div>;
}
