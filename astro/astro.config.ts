import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { lexiconIntegration } from "@bastion-falls/astro-lexicon-integration";
import satteriAutoImport from "@bastion-falls/satteri-auto-import";
import satteriMarkmap from "@bastion-falls/satteri-markmap";
import lensmap from "@lensmap/starlight";
import kingraph from "@nicodoggie/kingraph/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import expressiveCode from "astro-expressive-code";
import mermaid from "astro-mermaid";
import flowbiteReact from "flowbite-react/plugin/astro";
import starlightAutoSidebar from "starlight-auto-sidebar";
import { timelineGenerator } from "./src/integrations/timeline-generator.ts";
import { vscodeFrontmatterSchemas } from "./src/integrations/vscode-frontmatter-schemas.ts";
import satteriRewriteLinks from "./src/plugins/satteri-rewrite-links.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const autoImports = [
  "./src/components/inline-references/Spell.astro",
  "./src/components/inline-references/Item.astro",
  "./src/components/inline-references/Creature.astro",
  "./src/components/inline-references/Feat.astro",
  "./src/components/inline-references/ConditionDisease.astro",
  "./src/components/inline-references/Sense.astro",
  "./src/components/Stub.astro",
  "./src/components/FamilyTree.tsx",
  "./src/components/HomebrewSpell.astro",
  "./src/components/Incomplete.astro",
  "./src/components/MapViewer.tsx",
  "./src/components/Monster.astro",
  "./src/components/OutOfDate.astro",
  "./src/components/PopQuiz.astro",
  "./src/components/SeeAlso.astro",
  "./src/components/VehicleStatBlock.astro",
  "./src/components/Redirect.astro",
  "./src/components/SettingCard.astro",
];

const lexurgyLang = JSON.parse(
  fs.readFileSync(
    new URL("./src/languages/lexurgy.tmLanguage.json", import.meta.url),
    "utf-8",
  ),
);

export default defineConfig({
  output: "static",
  site: "https://bastion-falls.thekennel.info",
  markdown: {
    processor: satteri({
      features: {
        frontmatter: true,
        headingAttributes: true,
        gfm: true,
        directive: true,
      },
      mdastPlugins: [
        () => satteriAutoImport({ imports: autoImports, cwd: __dirname }),
        satteriRewriteLinks,
        () =>
          satteriMarkmap({
            darkThemeSelector: () => '[data-theme="dark"]',
          }),
      ],
    }),
  },
  redirects: {
    "/locations/confederation-of-apgarian-states": "/locations/apgar",
  },
  integrations: [
    react(),
    mermaid(),
    expressiveCode({
      shiki: {
        langs: [lexurgyLang],
      },
    }),
    sitemap(),
    starlight({
      title: "Bastion Falls",
      favicon: "/favicon.png",
      logo: {
        src: "/src/assets/orb-of-bastion.png",
        alt: "Bastion Falls",
      },
      customCss: ["/src/styles/global.css"],
      head: [
        {
          tag: "script",
          attrs: {
            src: "https://app.fantasy-calendar.com/js/embed.js",
          },
        },
        {
          tag: "script",
          attrs: { src: "/scripts/markmap-modal.js" },
        },
      ],
      social: [
        {
          icon: "laptop",
          label: "Blog",
          href: "/blog",
        },
        {
          icon: "open-book",
          label: "5e.tools Homebrew Bestiary",
          href: "/homebrew/bastion-falls-bestiary.json",
        },
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/nicodoggie/bastion-falls-astro",
        },
      ],
      sidebar: [
        {
          label: "Timeline",
          link: "/world/timeline/timeline-generated",
        },
        {
          label: "Blog",
          link: "/blog",
        },
        {
          label: "World",
          items: [
            {
              autogenerate: {
                directory: "world",
              },
            },
          ],
        },
        {
          label: "Help",
          items: [
            {
              autogenerate: {
                directory: "help",
              },
            },
          ],
        },
      ],
      components: {
        PageSidebar: "./src/components/PageSidebar.astro",
        Sidebar: "./src/components/starlight/Sidebar.astro",
        TwoColumnContent: "./src/components/starlight/TwoColumnContent.astro",
      },
      plugins: [starlightAutoSidebar()],
    }),
    mdx({
      extendMarkdownConfig: true,
    }),
    lensmap({
      mdx: {
        admittedSources: [
          fileURLToPath(
            new URL(
              "./src/content/docs/world/notes/the-vengeful/threads/eastonton.lensmap",
              import.meta.url,
            ),
          ),
        ],
      },
    }),
    sitemap(),
    vscodeFrontmatterSchemas(),
    timelineGenerator(),
    lexiconIntegration({
      localeId: "early-hick",
      title: "Early Hick Lexicon",
      lexiconGlob:
        "src/assets/languages/hickic/seneran/early-hick/lexicon/*.jsonld",
      outputDir: "src/generated/lexicon/early-hick",
      pageSize: 80,
      starlightMdx: {
        contentLexiconDirRelative:
          "src/content/docs/world/languages/hickic/seneran/early-hick/lexicon",
      },
      audio: {
        manifestPathRelative:
          "src/assets/languages/hickic/seneran/early-hick/audio/lexicon/tts-lexicon-manifest.json",
        publicBaseUrl: "/languages/hickic/seneran/early-hick/audio/lexicon",
      },
    }),
    lexiconIntegration({
      localeId: "middle-hick",
      title: "Middle Hick Lexicon",
      lexiconGlob:
        "src/assets/languages/hickic/seneran/middle-hick/lexicon/*.jsonld",
      outputDir: "src/generated/lexicon/middle-hick",
      pageSize: 80,
      starlightMdx: {
        contentLexiconDirRelative:
          "src/content/docs/world/languages/hickic/seneran/middle-hick/lexicon",
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss(), flowbiteReact(), kingraph()],
    build: {
      ssrEmitAssets: true,
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  },
  experimental: {
    contentIntellisense: true,
  },
});
