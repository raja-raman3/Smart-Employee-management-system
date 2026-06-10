import type { Metadata } from "next";
import "./globals.css";
import SidebarWrapper from "@/components/SidebarWrapper";
import AuthGuard from "@/components/AuthGuard";
import SceneWrapper from "@/components/SceneWrapper";
import { LanguageProvider } from "@/context/LanguageContext";

export const metadata: Metadata = {
  title: "Smart Employee - AI-Powered Management",
  description: "Intelligent employee database with AI-driven task reallocation, attrition prediction, and smart workforce analytics.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <AuthGuard>
            <div className="app-shell">
              <SidebarWrapper />
              <main className="main-content">
                <SceneWrapper>
                  {children}
                </SceneWrapper>
              </main>
            </div>
          </AuthGuard>
        </LanguageProvider>
      </body>
    </html>
  );
}
