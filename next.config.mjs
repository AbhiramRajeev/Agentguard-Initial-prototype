// GitHub Pages serves the site from /<repo-name>/, so the Pages build needs a base path.
// Local development (npm run dev) stays at http://localhost:3000/.
const isPagesBuild = process.env.GITHUB_PAGES === "true";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: isPagesBuild ? "/Agentguard-Initial-prototype" : "",
};
export default nextConfig;
