# Lilly Landing - 集成文档

## 1. 功能概述

Lilly AI Content Assistant 的欢迎页面，包含：
- 全屏视频背景（礼来入户视频）
- 打字机动画欢迎语
- 键盘敲击音效
- 礼来红主题（rgb(213, 44, 30)）
- "开始探索"按钮，跳转到主应用

## 2. 作为 Lovable 项目运行（L-App）

```bash
cd 礼来
npm install
npm run dev   # http://127.0.0.1:8096
```

## 3. 作为函数模块集成（L-Core）

### 安装

项目内部使用，通过 Vite 别名配置：

```typescript
// 父项目 vite.config.ts
"@lilly/landing": path.resolve(__dirname, "./packages/lilly-landing/src/core/index.ts")
```

### 使用

```typescript
import { runProject, DEFAULT_LANDING_CONFIG } from "@lilly/landing";

const result = await runProject({
  config: {
    welcomeLine1: "Welcome to Lilly's",
    welcomeLine2: "AI Content Assistant",
    videoSrc: "https://xxx.supabase.co/storage/v1/object/public/videos/lilly-entry-video.mp4",
    buttonText: "开始探索",
    navigateTo: "/app",
    brandColor: "213, 44, 30",
  }
});
```

## 4. 父项目路由集成

在父项目 `App.tsx` 中添加路由：

```tsx
import { LandingPage } from "../../packages/lilly-landing/src/app/pages/LandingPage";

<Routes>
  <Route path="/welcome" element={<LandingPage />} />
  <Route path="/" element={<AppShell />}>
    {/* 其他路由 */}
  </Route>
</Routes>
```

## 5. 视频文件

### 上传到 Supabase Storage

```bash
npm run upload-video
```

脚本会自动：
1. 检查视频文件大小（需 < 50MB）
2. 创建 videos bucket（如果不存在）
3. 上传视频并获取公开 URL

### 更新视频 URL

上传成功后，更新 `LandingPage.tsx` 中的视频 src：

```tsx
src="https://qqlwechtvktkhuheoeja.supabase.co/storage/v1/object/public/videos/lilly-entry-video.mp4"
```

## 6. 品牌配色

| 颜色 | HSL | RGB |
|------|-----|-----|
| 礼来红主色 | hsl(5, 75%, 48%) | rgb(213, 44, 30) |
| 礼来红浅色 | hsl(5, 75%, 97%) | - |
| 礼来红深色 | hsl(5, 80%, 32%) | - |

## 7. packages 目录说明

当前为空，预留给未来子项目：
- `packages/` - 放置子 L-Project

## 8. 常见问题

### Q: 视频不播放？
A: 检查视频路径是否正确，确保浏览器支持 mp4 格式

### Q: 打字机动画重复？
A: 使用 `useRef` 防止 React 18 StrictMode 重复执行

### Q: 按钮点击无反应？
A: 检查 `useNavigate` 是否在 `BrowserRouter` 上下文中

### Q: 视频上传失败？
A: 检查文件大小是否超过 50MB，检查 Supabase 密钥是否正确

