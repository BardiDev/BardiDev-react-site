export default function Monogram({ className = '' }) {
  return <span className={'bd-mark ' + className} dir="ltr" translate="no" aria-hidden="true">
    <span>B</span><span>D</span>
  </span>;
}
