import { Suspense } from "react";
import Image from "next/image";
import { Compass, UsersRound, Zap, ShieldCheck, ShoppingCart, TrendingUp } from "lucide-react";
import { Logo } from "@/components/ui";
import { AuthForm } from "@/components/auth-form";
import styles from "./login.module.css";

export const metadata = { title: "Log in" };

const categories = [
  { title: "Laptops", image: "/images/laptop.jpg" },
  { title: "Books & notes", image: "/images/book.jpg" },
  { title: "Audio", image: "/images/headphones.jpg" },
];

export default function Page() {
  return (
    <div className={styles.shell}>
      <aside className={styles.showcase} aria-label="About CampusMart">
        <div className={styles.showcaseBrand}><Logo /></div>
        <div className={styles.intro}>
          <h2>Your Campus.<br />Your <span>Marketplace.</span></h2>
          <p>Discover amazing products, connect with student sellers, and make campus shopping effortless.</p>
          <div className={styles.chips} aria-hidden="true">
            <span><Compass size={19} /> Discover</span>
            <span><UsersRound size={19} /> Connect</span>
            <span><Zap size={19} /> Shop</span>
          </div>
        </div>
        <div className={styles.collage} aria-hidden="true">
          <div className={styles.badge}><ShoppingCart size={19} /><span>Campus finds<small>Discover locally</small></span><TrendingUp size={16} /></div>
          <div className={styles.cards}>
            {categories.map((category) => (
              <div className={styles.card} key={category.title}>
                <div className={styles.cardImage}>
                  <Image src={category.image} alt="" fill unoptimized loading="eager" sizes="(max-width: 850px) 24vw, 15vw" />
                </div>
                <strong>{category.title}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.trust}><ShieldCheck size={25} /><span>Built for your campus community.</span><i /></div>
      </aside>
      <section className={styles.panel} aria-labelledby="login-heading">
        <div className={styles.panelInner}>
          <div className={styles.panelBrand}><Logo /></div>
          <header className={styles.heading}>
            <h1 id="login-heading">Welcome back</h1>
            <p>Access your campus marketplace account.</p>
          </header>
          <Suspense fallback={<p>Loading login form…</p>}><AuthForm register={false} /></Suspense>
        </div>
      </section>
    </div>
  );
}
