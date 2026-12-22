import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
const geist=localFont({src:"./fonts/geist-latin.woff2",display:"swap",variable:"--font-geist"});
export const metadata:Metadata={title:{default:"CampusMart | Campus marketplace",template:"%s | CampusMart"},description:"Discover student essentials and trusted campus sellers."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className={geist.variable}>{children}</body></html>}
