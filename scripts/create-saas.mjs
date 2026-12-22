#!/usr/bin/env node
/**
 * create-ai-saas CLI — Scaffold a new production-ready AI SaaS from this starter template.
 *
 * Interactive usage:
 *   pnpm scaffold
 *   pnpm dlx create-ai-saas my-saas
 *
 * Non-interactive (AI / CI friendly):
 *   pnpm scaffold -- ../pulse-ai --name "PulseAI" --domain https://pulseai.dev \
 *     --email support@pulseai.dev --billing creem \
 *     --disable agentSearch,storageUploads --no-install --no-git --yes
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATE_ROOT = path.resolve(__dirname, "..");

const EXCLUDED_NAMES = new Set([
  ".git",
  ".next",
  "node_modules",
  ".env",
  ".env.local",
  ".vercel",
  "coverage",
  ".DS_Store",
  "tsconfig.tsbuildinfo",
  "next-env.d.ts",
]);

const OPTIONAL_FEATURES = [
  "agentSearch",
  "floatingAgentChat",
  "apiKeys",
  "storageUploads",
  "adminConsole",
  "newsletter",
  "roiCalculator",
  "testimonials",
  "blog",
  "changelog",
  "cookieConsent",
];

function parseArgs(argv) {
  const args = argv.slice(2).filter((a) => a !== "--");
  const positional = [];
  const flags = {};

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token.startsWith("--no-")) {
      flags[token.slice(5)] = false;
    } else if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = args[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else if (token === "-h") {
      flags.help = true;
    } else if (token === "-y") {
      flags.yes = true;
    } else {
      positional.push(token);
    }
  }

  return { positional, flags };
}

function toSlug(input) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toBrandName(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function printHelp() {
  console.log(`
create-ai-saas — Scaffold a new production-grade AI SaaS project (pnpm-only)

Usage:
  pnpm scaffold -- <target-dir> [options]
  pnpm dlx create-ai-saas <target-dir> [options]

Options:
  --name <BrandName>         Product brand name (e.g. PulseAI)
  --slug <slug>              Package slug & storage prefix (default: target folder name)
  --domain <https://...>     Production domain (default: https://<slug>.dev)
  --email <support@...>      Support & Resend sender email
  --billing <stripe|creem>   Default payment provider (default: stripe)
  --disable <a,b,c>          Comma-separated siteConfig.features flags to turn off
  --install / --no-install   Run pnpm install after scaffolding (default: false with --yes)
  --git / --no-git           Initialize a clean git repo (default: true)
  -y, --yes                  Non-interactive mode (accept defaults for omitted options)
  -h, --help                 Show this help message

Optional feature flags for --disable:
  ${OPTIONAL_FEATURES.join(", ")}
`);
}

function copyTemplate(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (EXCLUDED_NAMES.has(entry.name)) continue;
    if (entry.name.endsWith(".tsbuildinfo")) continue;

    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isSymbolicLink()) {
      const linkTarget = fs.readlinkSync(srcPath);
      fs.symlinkSync(linkTarget, destPath);
    } else if (entry.isDirectory()) {
      copyTemplate(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function replaceInFile(targetDir, relPath, replacer) {
  const fullPath = path.join(targetDir, relPath);
  if (!fs.existsSync(fullPath)) return;
  const before = fs.readFileSync(fullPath, "utf8");
  const after = replacer(before);
  if (before !== after) {
    fs.writeFileSync(fullPath, after, "utf8");
  }
}

async function main() {
  const { positional, flags } = parseArgs(process.argv);

  if (flags.help) {
    printHelp();
    process.exit(0);
  }

  const interactive = !flags.yes && process.stdin.isTTY;
  const rl = interactive
    ? readline.createInterface({ input: process.stdin, output: process.stdout })
    : null;

  const ask = async (question, fallback) => {
    if (!rl) return fallback;
    const answer = (await rl.question(`${question} (${fallback}): `)).trim();
    return answer || fallback;
  };

  try {
    const rawTarget = positional[0] || (await ask("Target directory", "../my-ai-saas"));
    const targetDir = path.resolve(process.cwd(), rawTarget);

    if (targetDir === TEMPLATE_ROOT || targetDir.startsWith(`${TEMPLATE_ROOT}${path.sep}`)) {
      console.error("Error: Target directory cannot be inside the starter template repository.");
      process.exit(1);
    }

    if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
      console.error(`Error: Target directory "${targetDir}" already exists and is not empty.`);
      process.exit(1);
    }

    const defaultSlug = toSlug(path.basename(targetDir)) || "my-ai-saas";
    const slug = toSlug(String(flags.slug || (await ask("Project slug", defaultSlug))));
    const defaultName = toBrandName(slug) || "MySaaS";
    const name = String(flags.name || (await ask("Brand name", defaultName))).trim();
    const defaultDomain = `https://${slug}.dev`;
    const domain = String(flags.domain || (await ask("Production domain", defaultDomain)))
      .trim()
      .replace(/\/+$/, "");
    const defaultEmail = `support@${domain.replace(/^https?:\/\//, "")}`;
    const email = String(flags.email || (await ask("Support email", defaultEmail))).trim();
    const billingInput = String(
      flags.billing || (await ask("Payment provider [stripe|creem]", "stripe")),
    )
      .trim()
      .toLowerCase();
    const billing = billingInput === "creem" ? "creem" : "stripe";
    const twitter = `@${slug.replace(/-/g, "")}`;

    const disabledSet = new Set(
      typeof flags.disable === "string"
        ? flags.disable
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    );

    const shouldInstall =
      typeof flags.install === "boolean"
        ? flags.install
        : interactive
          ? (await ask("Run pnpm install now? [y/N]", "N")).toLowerCase() === "y"
          : false;
    const shouldGit = typeof flags.git === "boolean" ? flags.git : true;

    console.log(`\nScaffolding "${name}" (${slug}) into ${targetDir}...`);
    copyTemplate(TEMPLATE_ROOT, targetDir);

    // 1. Patch src/config/site.ts
    replaceInFile(targetDir, "src/config/site.ts", (content) => {
      let next = content
        .replace(/name:\s*"[^"]+"/, `name: "${name}"`)
        .replace(/slug:\s*"[^"]+"/, `slug: "${slug}"`)
        .replace(/domain:\s*"[^"]+"/, `domain: "${domain}"`)
        .replace(/supportEmail:\s*"[^"]+"/, `supportEmail: "${email}"`)
        .replace(/twitterHandle:\s*"[^"]+"/, `twitterHandle: "${twitter}"`)
        .replace(/letter:\s*"[^"]+"/, `letter: "${name.slice(0, 1).toUpperCase()}"`)
        .replace(
          /provider:\s*"[^"]+"\s+as\s+PaymentProvider/,
          `provider: "${billing}" as PaymentProvider`,
        );

      for (const feat of disabledSet) {
        if (OPTIONAL_FEATURES.includes(feat)) {
          next = next.replace(new RegExp(`(${feat}:\\s*)true`), "$1false");
        }
      }
      return next;
    });

    // 2. Patch package.json (set slug name & strip template CLI bin/scaffold)
    const pkgPath = path.join(targetDir, "package.json");
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    pkg.name = slug;
    pkg.description = `${name} — AI SaaS built with Next.js 16, Vercel AI SDK 7, Supabase & ${billing === "creem" ? "Creem" : "Stripe"}.`;
    delete pkg.bin;
    if (pkg.scripts) {
      delete pkg.scripts.scaffold;
    }
    fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");

    // Remove template-only scaffolder from generated project
    const copiedScaffolder = path.join(targetDir, "scripts/create-saas.mjs");
    if (fs.existsSync(copiedScaffolder)) {
      fs.unlinkSync(copiedScaffolder);
    }

    // 3. Patch bilingual dictionaries & .env.example -> .env.local
    replaceInFile(targetDir, "src/lib/i18n/en.ts", (c) => c.replace(/AetherKit/g, name));
    replaceInFile(targetDir, "src/lib/i18n/zh.ts", (c) => c.replace(/AetherKit/g, name));
    replaceInFile(targetDir, ".env.example", (c) =>
      c.replace(/RESEND_FROM_EMAIL=.*/, `RESEND_FROM_EMAIL=${email}`),
    );
    const envExamplePath = path.join(targetDir, ".env.example");
    const envLocalPath = path.join(targetDir, ".env.local");
    if (fs.existsSync(envExamplePath) && !fs.existsSync(envLocalPath)) {
      fs.copyFileSync(envExamplePath, envLocalPath);
    }

    // 4. Optional pnpm install
    if (shouldInstall) {
      console.log("\nInstalling dependencies with pnpm...");
      execSync("pnpm install", { cwd: targetDir, stdio: "inherit" });
    }

    // 5. Optional clean git init
    if (shouldGit) {
      try {
        execSync("git init -b main", { cwd: targetDir, stdio: "ignore" });
        execSync("git add -A", { cwd: targetDir, stdio: "ignore" });
        execSync('git commit --no-verify -m "chore: initial scaffold from ai-saas-starter"', {
          cwd: targetDir,
          stdio: "ignore",
        });
      } catch {
        // Non-fatal if git user.name/email isn't configured in CI
      }
    }

    const relTarget = path.relative(process.cwd(), targetDir) || targetDir;
    console.log(`\nCreated ${name} at ${targetDir}`);
    console.log("\nNext steps:");
    console.log(`  cd ${relTarget}`);
    if (!shouldInstall) {
      console.log("  pnpm install");
    }
    console.log("  pnpm dev           # Boots immediately in zero-key Demo Mode");
    console.log("  pnpm env:check     # Inspect LIVE vs DEMO integrations");
    console.log("  pnpm verify        # Run all 5 strict production gates\n");
  } finally {
    rl?.close();
  }
}

main().catch((err) => {
  console.error("Scaffold failed:", err.message);
  process.exit(1);
});
