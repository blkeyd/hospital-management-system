export default function MyField(props: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="fieldset">
      <legend className="fieldset-legend">{props.label}</legend>
      {props.children}
      <p className="min-h-5 text-xs text-error">{props.error}</p>
    </fieldset>
  );
}