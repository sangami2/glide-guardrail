export default function ProductMark({className=""}:{className?:string}){
  return <span className={`signal-mark ${className}`.trim()} aria-hidden="true">
    <svg viewBox="0 0 32 32" role="presentation">
      <path d="M7 9h3.5c3 0 2.5 7 6 7H25"/>
      <path className="mark-center-line" d="M7 16h18"/>
      <path d="M7 23h3.5c3 0 2.5-7 6-7H25"/>
      <circle cx="25" cy="16" r="2.35"/>
    </svg>
  </span>;
}
