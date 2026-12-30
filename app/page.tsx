import { redirect } from "next/navigation";
import { defaultLocale } from "./i18n/getMessages";

export default function Root() {
  redirect(`/${defaultLocale}`);
}
