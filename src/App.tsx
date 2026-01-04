import { Routes, Route } from "react-router-dom";
import { LandingPage } from "@/app/pages/LandingPage";
import { AppShell } from "@/app/AppShell";
import { MediaLibraryPage } from "@/app/pages/MediaLibraryPage";
import { VideoDetailPage } from "@/app/pages/VideoDetailPage";
import { RulesManagementPage } from "@/app/pages/RulesManagementPage";
import { ConversationDemoPage } from "@/app/pages/ConversationDemoPage";

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Routes>
        {/* 首页：欢迎页面 */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/welcome" element={<LandingPage />} />
        
        {/* 主应用 */}
        <Route path="/app" element={<AppShell />} />

        {/* 素材库 */}
        <Route path="/media" element={<AppShell><MediaLibraryPage /></AppShell>} />
        <Route path="/media/:videoId" element={<AppShell><VideoDetailPage /></AppShell>} />

        {/* 规则管理 */}
        <Route path="/rules" element={<AppShell><RulesManagementPage /></AppShell>} />

        {/* 对话演示 */}
        <Route path="/demo" element={<ConversationDemoPage />} />
      </Routes>
    </div>
  );
}

export default App;

