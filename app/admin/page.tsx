import { redirect } from "next/navigation";

export default function AdminShortcutPage(): never {
  redirect("/dashboard/admin");
}
