import { BookOpen, Laptop, PenLine, House, Shirt, Sparkles } from "lucide-react";
export function CategoryIcon({name}:{name:string}) {
 const Icon = ({book:BookOpen,device:Laptop,pen:PenLine,home:House,shirt:Shirt,spark:Sparkles} as const)[name as "book"] || Sparkles;
 return <Icon size={26} strokeWidth={1.6} aria-hidden="true"/>;
}
