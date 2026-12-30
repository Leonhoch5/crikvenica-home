type FooterProps = {
  copyright: string;
  disclaimer: string;
};

export function Footer({ copyright, disclaimer }: FooterProps) {
  return (
    <footer className="bg-ink text-[#dfe4e2]">
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 py-8">
        <p>{copyright}</p>
        <p>{disclaimer}</p>
      </div>
    </footer>
  );
}
