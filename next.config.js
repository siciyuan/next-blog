/** @type {import('next').NextConfig} */
const nextConfig = {
  // 静态导出：构建产物输出到 out/，可直接部署到
  // Cloudflare Pages / GitHub Pages 等任意静态托管
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  // trailingSlash: true 时，Next/Vercel 会把 /xxx.html 308 重定向到 /xxx.html/，
  // 导致 public 下的搜索引擎验证文件（ByteDanceVerify.html、yandex_*.html）
  // 访问时落到 404。关闭该自动重定向后，静态文件可按原路径直接访问，
  // 而目录型路由（/about/index.html）仍由托管平台按目录索引正常返回。
  skipTrailingSlashRedirect: true,
  experimental: {
    outputFileTracingIncludes: {
      '/': ['./content/**/*'],
    },
  },
}
module.exports = nextConfig
