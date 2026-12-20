import type { Contribution, OssProject } from "./types";

/*
 * Open-source contributions, shown near the top of the homepage and on the
 * résumé. To add one: add its project below (once), then add the pull
 * request to `contributions`. When a pull request is merged, set its status
 * to "merged" and add the merge date. headline, points and showcase are
 * optional and make its card richer. Everything else (the counts, the
 * order, the links) is worked out from these two lists, and
 * tests/unit/open-source.test.ts checks them.
 */

/** Star counts were read from GitHub on 2026-12-20 (quarkus 16,042; POT 2,878; pytorch-lightning 31,530; flutter/packages 5,360). Update them when adding a pull request. */
export const ossProjects: OssProject[] = [
  {
    id: "quarkus",
    name: "Quarkus",
    repo: "quarkusio/quarkus",
    description: "Kubernetes-native Java framework from Red Hat",
    language: "Java",
    stars: "16k",
    accent: "#4695eb",
  },
  {
    id: "pot",
    name: "Python Optimal Transport",
    repo: "PythonOT/POT",
    description: "Optimal transport solvers for machine learning",
    language: "Python",
    stars: "2.9k",
    accent: "#f5b942",
  },
  {
    id: "lightning",
    name: "PyTorch Lightning",
    repo: "Lightning-AI/pytorch-lightning",
    description: "Deep learning framework for training PyTorch models",
    language: "Python",
    stars: "31.5k",
    accent: "#792ee5",
  },
  {
    id: "flutter-packages",
    name: "Flutter Packages",
    repo: "flutter/packages",
    description: "Official packages for Flutter, Google's UI toolkit",
    language: "Dart",
    stars: "5.4k",
    accent: "#54c5f8",
  },
];

export const contributions: Contribution[] = [
  {
    project: "flutter-packages",
    number: 14101,
    title: "[cupertino_ui] Fix CupertinoContextMenu crash when removed mid-press",
    summary: "Stops CupertinoContextMenu from crashing when it is removed during a long press, and when it has no route above it.",
    status: "open",
    opened: "2026-12-20",
    fixes: 199065,
    fixesRepo: "flutter/flutter",
    tags: ["Dart", "Flutter", "Widgets", "Tests"],
    headline: "Fixed a Flutter context menu crash mid-press",
    points: [
      "Removing the menu mid long press, like a list item scrolled away, ran its animation listener on a widget being unmounted, and it threw.",
      "dispose() now removes that listener first, and a menu with no route above it (in an OverlayEntry) no longer crashes on each press.",
      "Added three tests (removed at 0ms, at 200ms, and no route) that fail before the fix and pass after it.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "long press, then the menu is removed" },
        { kind: "err", text: "Null check operator used on a null value" },
      ],
      after: [
        { kind: "cmd", text: "long press, then the menu is removed" },
        { kind: "ok", text: "disposed cleanly, no crash" },
      ],
    },
  },
  {
    project: "lightning",
    number: 22375,
    title: "Fix LightningCLI failing to link subcommand arguments such as ckpt_path",
    summary: "Lets LightningCLI link ckpt_path and other subcommand arguments, by adding them to the parser before add_arguments_to_parser runs.",
    status: "open",
    opened: "2026-12-19",
    fixes: 18885,
    tags: ["Python", "CLI", "jsonargparse", "Tests"],
    headline: "Fixed linking ckpt_path in LightningCLI",
    points: [
      "Linking ckpt_path in add_arguments_to_parser crashed with \"No action for key\", since subcommand arguments were added after it.",
      "Subcommand arguments like ckpt_path, weights_only and verbose are now added first, then the custom ones, through one shared helper.",
      "Added a test for fit, validate, test and predict that fails before the fix and passes after it.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: 'parser.link_arguments("ckpt_path", "my_callback.ckpt_path")' },
        { kind: "err", text: 'ValueError: No action for key "ckpt_path"' },
      ],
      after: [
        { kind: "cmd", text: 'parser.link_arguments("ckpt_path", "my_callback.ckpt_path")' },
        { kind: "ok", text: "linked for fit, validate, test and predict" },
      ],
    },
  },
  {
    project: "quarkus",
    number: 59456,
    title: "Allow choosing the key algorithm in the Let's Encrypt CLI",
    summary: "Adds a --key-algorithm option to issuing and renewing certificates (RSA 2048 to 4096, or EC 256 and 384), where every key used to be RSA 2048.",
    status: "open",
    opened: "2026-12-17",
    fixes: 59408,
    tags: ["Java", "CLI", "TLS", "Docs", "Tests"],
    headline: "Pick the key type for Let's Encrypt certificates",
    points: [
      "Added --key-algorithm to issue-certificate and renew-certificate: RSA-2048, RSA-3072, RSA-4096, EC-256 or EC-384.",
      "Issuing works as before when you leave it out, and renewing keeps the key type of the current certificate.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "quarkus tls lets-encrypt issue-certificate" },
        { kind: "out", text: "key: RSA 2048, always" },
      ],
      after: [
        { kind: "cmd", text: "quarkus tls lets-encrypt issue-certificate --key-algorithm EC-384" },
        { kind: "ok", text: "key: EC 384" },
        { kind: "cmd", text: "quarkus tls lets-encrypt renew-certificate" },
        { kind: "ok", text: "keeps the current key type" },
      ],
    },
  },
  {
    project: "quarkus",
    number: 59429,
    title: "Do not index files under META-INF as classes",
    summary: "Fixes a build crash when a jar ships a text file ending in .class: indexing now skips META-INF but keeps multi-release classes.",
    status: "merged",
    opened: "2026-12-16",
    merged: "2026-12-16",
    fixes: 59412,
    tags: ["Java", "Jandex", "Build", "Tests"],
    headline: "Fixed a build crash in Quarkus' class indexing",
    points: [
      "Any file ending in .class was read as bytecode, so a plain-text service file under META-INF broke the build.",
      "Indexing now skips META-INF but keeps multi-release classes, through one helper used for jars, folders and app classes.",
      "Added tests that index a jar and a folder holding such a file.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "index META-INF/services/foo.class" },
        { kind: "err", text: "Jandex: invalid class file" },
        { kind: "err", text: "build fails" },
      ],
      after: [
        { kind: "out", text: "skip  META-INF/services/foo.class" },
        { kind: "out", text: "index META-INF/versions/<n>/*.class" },
        { kind: "ok", text: "build passes" },
      ],
    },
  },
  {
    project: "pot",
    number: 957,
    title: "Respect method in ot.solve for unbalanced OT",
    summary: "Makes ot.solve run the solver you ask for instead of always Sinkhorn, adds a log-domain solver, and turns silent fallbacks into clear errors.",
    status: "open",
    opened: "2026-12-15",
    fixes: 956,
    tags: ["Python", "NumPy", "Solvers", "Docs", "Tests"],
    headline: "Made ot.solve run the solver you ask for",
    points: [
      "For unbalanced OT, method was ignored: \"mm\" and \"lbfgsb\" quietly ran Sinkhorn and returned its result.",
      "They now call mm_unbalanced and lbfgsb_unbalanced, and a new log-domain solver handles \"sinkhorn_log\".",
      "Cases that can't work raise a clear error, with tests that fail before the fix and pass after it.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: 'ot.solve(M, a, b, reg=0.5, unbalanced=1.0, method="mm")' },
        { kind: "err", text: "runs Sinkhorn anyway, no warning" },
      ],
      after: [
        { kind: "cmd", text: 'ot.solve(M, a, b, reg=0.5, unbalanced=1.0, method="mm")' },
        { kind: "ok", text: "runs mm_unbalanced" },
      ],
    },
  },
];

export const projectOf = (c: Contribution): OssProject => {
  const project = ossProjects.find((p) => p.id === c.project);
  if (!project) throw new Error(`Unknown open-source project "${c.project}"`);
  return project;
};

export const pullHref = (c: Contribution) => `https://github.com/${projectOf(c).repo}/pull/${c.number}` as const;
export const issueHref = (c: Contribution) =>
  c.fixes ? (`https://github.com/${c.fixesRepo ?? projectOf(c).repo}/issues/${c.fixes}` as const) : undefined;
export const repoHref = (p: OssProject) => `https://github.com/${p.repo}` as const;

/** Every pull request Himanshu has opened against projects he doesn't own. */
export const allPullsHref =
  "https://github.com/search?q=author%3Ahimanshudixit2002+type%3Apr+-user%3Ahimanshudixit2002&type=pullrequests" as const;

const rank: Record<Contribution["status"], number> = { merged: 0, open: 1, closed: 2 };

/** Merged first, then open, then closed; newest first within each. */
export function orderedContributions(list: readonly Contribution[] = contributions): Contribution[] {
  return [...list].sort((a, b) => rank[a.status] - rank[b.status] || (b.merged ?? b.opened).localeCompare(a.merged ?? a.opened));
}

/** "16k" → 16000, "2.9k" → 2900. */
const starCount = (stars: string) => Math.round(parseFloat(stars) * (/k$/i.test(stars) ? 1000 : 1));

export function openSourceStats(list: readonly Contribution[] = contributions) {
  const projectIds = new Set(list.map((c) => c.project));
  const stars = ossProjects.filter((p) => projectIds.has(p.id)).reduce((sum, p) => sum + starCount(p.stars), 0);
  return {
    pulls: list.length,
    merged: list.filter((c) => c.status === "merged").length,
    open: list.filter((c) => c.status === "open").length,
    projects: projectIds.size,
    stars: stars >= 1000 ? `${(stars / 1000).toFixed(stars >= 10000 ? 0 : 1)}k` : String(stars),
  };
}

/** Projects with at least one contribution, the busiest first. */
export function contributedProjects(list: readonly Contribution[] = contributions): OssProject[] {
  const count = (p: OssProject) => list.filter((c) => c.project === p.id).length;
  return ossProjects.filter((p) => count(p) > 0).sort((a, b) => count(b) - count(a));
}
