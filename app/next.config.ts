import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  // 浏览器用 127.0.0.1 访问时，Next 16 默认把 /_next/webpack-hmr 当跨域请求拦掉，
  // HMR 握手失败 → 客户端不水合 → 页面永远停在"加载中..."、登录按钮点了没反应。
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
