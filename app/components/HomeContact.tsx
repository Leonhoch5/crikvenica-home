"use client";

import * as React from "react";
import { ContactForm } from "./ContactForm";

export function HomeContact({ villas }: { villas: string[] }) {
  const [dates, setDates] = React.useState({ arrival: "", departure: "" });

  return (
    <ContactForm
      villas={villas}
      arrival={dates.arrival}
      departure={dates.departure}
      onDatesChange={(arrival, departure) => setDates({ arrival, departure })}
    />
  );
}
