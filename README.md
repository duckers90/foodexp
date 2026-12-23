# 《食品化学虚拟实验室》部署说明（Vercel）

面向东莞食品企业产品的《食品化学实验》8 大交互式虚拟仿真实验平台，基于 Vite + React + TypeScript + Tailwind CSS 构建。所有实验数据、得分与错题记录均保存在学生浏览器本地（`localStorage`），**无需配置后端服务器或任何环境变量**。

## 方式一：通过 GitHub 关联自动部署（推荐）

1. 将本项目导出或推送到您的 GitHub 仓库（如不希望公开教学源码，可设置为 **Private 私有仓库**）。
2. 登录 [Vercel](https://vercel.com/)，点击 **Add New → Project**，导入该 GitHub 仓库。
3. 核对构建配置（仓库内 `vercel.json` 已预配置，通常自动识别）：
   - **Framework Preset**：`Vite`
   - **Install Command**：`npm install`
   - **Build Command**：`npm run build`
   - **Output Directory**：`dist`
   - **Environment Variables**：留空（无需填写）
4. 点击 **Deploy**，约 30–60 秒后即可获得 `https://<项目名>.vercel.app` 在线访问链接。

## 方式二：通过 Vercel CLI 命令行部署

在项目根目录依次执行：

```bash
npm install
npx vercel login
npx vercel
npx vercel --prod
```

## 上线与教学使用注意事项

- **隐私文件防护**：已在 `.gitignore` 与 `.vercelignore` 中排除 `public/assets/aistudio/`，避免上传的原始申报书附件随 GitHub 仓库或 Vercel CLI 公开。
- **校园网与国内访问**：`*.vercel.app` 在部分国内校园网可能加载较慢；用于正式课堂教学时，可在 Vercel 后台 **Settings → Domains** 绑定已备案域名，或将 `npm run build` 生成的 `dist` 目录部署至国内静态托管平台。
- **成绩留存提示**：学生记录保存在各自设备浏览器中，课后请提醒学生在「成绩与错题」页面点击 **导出 CSV 成绩单** 或 **打印学习报告** 提交。
