type Props = {
  title: string;
  milestone: string;
};

/** Temporary page body until the feature lands in its milestone. */
export function Placeholder({ title, milestone }: Props) {
  return (
    <section>
      <h1>{title}</h1>
      <p>Připravuje se ({milestone}).</p>
    </section>
  );
}
