"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export default function SceneWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const getSceneClass = (path: string) => {
    if (path === "/") return "scene-dashboard";
    if (path === "/employees") return "scene-employees";
    if (path === "/performance") return "scene-performance";
    if (path === "/resume") return "scene-resume";
    if (path === "/password") return "scene-security";
    if (path.startsWith("/ai/")) return "scene-resume";
    return "scene-generic";
  };

  const sceneClass = getSceneClass(pathname);

  return (
    <div className={`scene-base ${sceneClass}`}>
      {children}
    </div>
  );
}
