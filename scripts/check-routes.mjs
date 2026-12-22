import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--port", "3199"], { stdio: "pipe" });
const routes = ["/", "/products", "/products?q=book&sort=price-asc", "/products/01", "/categories/books", "/vendors", "/vendors/the-study-shelf", "/help", "/help/safety", "/login", "/register", "/account", "/account/orders", "/account/orders/CM-1042", "/account/wishlist", "/vendor/dashboard", "/vendor/products", "/vendor/products/new", "/vendor/products/01/edit", "/vendor/orders", "/admin", "/admin/vendors", "/admin/reports"];
try {
  let ready = false;
  for (let i = 0; i < 50; i++) {
    try { const response = await fetch("http://127.0.0.1:3199"); if (response.ok) { ready = true; break; } } catch {}
    await delay(200);
  }
  if (!ready) throw new Error("Production server did not start");
  for (const route of routes) {
    const response = await fetch("http://127.0.0.1:3199" + route);
    console.log(response.status, route);
    if (!response.ok) process.exitCode = 1;
    await response.text();
  }
} finally { server.kill(); }
