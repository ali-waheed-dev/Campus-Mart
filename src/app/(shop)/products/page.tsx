import { Catalogue } from "@/components/catalogue";

export const metadata = { title: "Product catalogue" };
export const revalidate = 60;
export default function Page() {
  return <Catalogue/>;
}
