import { Suspense } from "react";
import { Logo } from "@/components/ui";
import { AuthForm } from "@/components/auth-form";
export const metadata={title:"Join CampusMart"};
export default function Page(){return <div className="auth-card"><Logo/><h1>Join CampusMart</h1><p>Make your campus marketplace profile.</p><Suspense><AuthForm register/></Suspense></div>}
