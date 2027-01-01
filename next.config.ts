import type { NextConfig } from "next"

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Два корневых макета (ru на /, en на /en/), поэтому у 404 своя страница.
  experimental: { globalNotFound: true },
}

export default config
