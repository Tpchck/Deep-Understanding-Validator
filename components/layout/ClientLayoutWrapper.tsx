'use client';

import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import Sidebar, { HistoryEntry } from "./Sidebar";
import GlobalBackground from "@/components/ui/GlobalBackground";
import IntroDialog from "@/components/ui/IntroDialog";
import { MotionConfig, motion } from "framer-motion";

interface ClientLayoutWrapperProps {
  children: ReactNode;
  isSignedIn: boolean;
  isGuest: boolean;
  userEmail: string | null;
  nickname: string;
  history: HistoryEntry[];
}

export default function ClientLayoutWrapper({
  children,
  isSignedIn,
  isGuest,
  userEmail,
  nickname,
  history,
}: ClientLayoutWrapperProps) {
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const isLandingPage = pathname === "/";
  const showSidebar = isSignedIn && !isLandingPage;

  return (
    <>
      <GlobalBackground />
      
      {showSidebar && <IntroDialog />}

      {showSidebar && (
        <Sidebar 
          email={userEmail ?? ""}
          isGuest={isGuest}
          nickname={nickname} 
          history={history} 
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
      )}
      
      <div 
        className={`relative z-10 flex-1 min-h-screen transition-all duration-300 ease-in-out ${
          showSidebar ? (isSidebarCollapsed ? "md:ml-20" : "md:ml-64") : "ml-0"
        }`}
      >
        {/* Enter animation only. An exit animation (AnimatePresence mode="wait") made
            the App Router render the new page inside the exiting wrapper, so every
            page mounted twice and the quiz requested its question twice. */}
        <MotionConfig reducedMotion="user">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="min-h-screen"
          >
            {children}
          </motion.div>
        </MotionConfig>
      </div>
    </>
  );
}
