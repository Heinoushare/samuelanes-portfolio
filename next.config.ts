import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    // The default quality of 75 re-encodes line art destructively: the Altium
    // schematic drops from 276 KB to 68 KB at unchanged dimensions, which eats
    // thin traces and antialiased text. Next 16 rejects any quality not listed
    // here, so 95 has to be declared before a figure can ask for it.
    qualities: [75, 95],
  },
  async redirects() {
    return [
      // Short alias for the Carnegie Mellon Racing section, so /cmr and
      // /cmr/delaunay reach the same pages as /projects/fsae.
      {
        source: "/cmr",
        destination: "/projects/fsae",
        permanent: false,
      },
      {
        source: "/cmr/:slug*",
        destination: "/projects/fsae/:slug*",
        permanent: false,
      },
      // Short alias for the Brick18 page. The QR code on the board silkscreen
      // points here rather than at the project path, so the page can move
      // later without stranding the boards.
      {
        source: "/brick18",
        destination: "/projects/brick18",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
