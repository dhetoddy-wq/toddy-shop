/** @type {import('next').NextConfig} */
const nextConfig = {
  // The local database (PGlite) must be loaded from node_modules, not bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingIncludes: {
    "/**": ["./db/schema.sql"],
  },
};
export default nextConfig;
