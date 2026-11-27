const colors: Record<string, string> = {
  pending: "badge-warning",
  confirmed: "badge-info",
  completed: "badge-success",
  cancelled: "badge-error",
};

export default function StatusBadge(props: { status: string }) {
  return (
    <span className={"badge badge-sm capitalize " + (colors[props.status] || "badge-ghost")}>
      {props.status}
    </span>
  );
}