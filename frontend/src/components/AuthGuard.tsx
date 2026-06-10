"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    // Basic check for token in localStorage
    const authCheck = () => {
      const token = localStorage.getItem("token");
      const isLoginPage = pathname === "/login";

      if (!token && !isLoginPage) {
        setAuthorized(false);
        router.push("/login");
      } else {
        setAuthorized(true);
      }
    };

    authCheck();
  }, [pathname, router]);

  // If we are on login page, we can show it
  if (pathname === "/login") return <>{children}</>;

  // Otherwise only show children if authorized
  return authorized ? <>{children}</> : null;
}
