import type { Contribution, OssProject } from "./types";

/*
 * Open-source contributions, shown near the top of the homepage and on the
 * résumé. To add one: add its project below (once), then add the pull
 * request to `contributions`. When a pull request is merged, set its status
 * to "merged" and add the merge date. headline, points and showcase are
 * optional and make its card richer. Everything else (the counts, the
 * order, the links) is worked out from these two lists, and
 * tests/unit/open-source.test.ts checks them.
 *
 * How the star total is counted: it adds up only the projects that have
 * merged a pull request, each project once however many were merged there.
 * Pull requests in review or closed add nothing, so opening more of them
 * can't raise it. The site also shows a star count only beside merged work.
 * The banner on the GitHub profile (himanshudixit2002/himanshudixit2002,
 * assets/header.svg) has the same totals typed in: change both together.
 */

/** Star counts were read from GitHub on 2026-12-31 (home-assistant 93,473; storybook 92,117; tidb 40,900; istio 38,642; netty 35,078; pytorch-lightning 31,562; quarkus 16,060; grpc-java 12,088; flutter/packages 5,364; POT 2,881). Update them when adding a pull request. */
export const ossProjects: OssProject[] = [
  {
    id: "quarkus",
    name: "Quarkus",
    repo: "quarkusio/quarkus",
    description: "Kubernetes-native Java framework from Red Hat",
    language: "Java",
    stars: "16.1k",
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
    stars: "31.6k",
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
  {
    id: "netty",
    name: "Netty",
    repo: "netty/netty",
    description: "Asynchronous network framework for Java",
    language: "Java",
    stars: "35.1k",
    accent: "#a8b8c8",
  },
  {
    id: "grpc-java",
    name: "gRPC Java",
    repo: "grpc/grpc-java",
    description: "The Java implementation of gRPC",
    language: "Java",
    stars: "12.1k",
    accent: "#379c9c",
  },
  {
    id: "istio",
    name: "Istio",
    repo: "istio/istio",
    description: "Service mesh for Kubernetes, a CNCF project",
    language: "Go",
    stars: "38.6k",
    accent: "#466bb0",
  },
  {
    id: "home-assistant",
    name: "Home Assistant",
    repo: "home-assistant/core",
    description: "Open-source home automation that runs locally",
    language: "Python",
    stars: "93.5k",
    accent: "#18bcf2",
  },
  {
    id: "storybook",
    name: "Storybook",
    repo: "storybookjs/storybook",
    description: "Workshop for building and testing UI components",
    language: "TypeScript",
    stars: "92.1k",
    accent: "#ff4785",
  },
  {
    id: "tidb",
    name: "TiDB",
    repo: "pingcap/tidb",
    description: "Distributed SQL database, compatible with MySQL",
    language: "Go",
    stars: "40.9k",
    accent: "#f2483f",
  },
];

export const contributions: Contribution[] = [
  {
    project: "home-assistant",
    number: 200774,
    title: "Convert the step of a number when its unit is changed",
    summary: "Converts a number's step along with its unit in Home Assistant, so its slider still works after you change the unit.",
    status: "open",
    opened: "2026-12-30",
    fixes: 200754,
    tags: ["Python", "Smart home", "Unit conversion", "Tests"],
    headline: "Fixed Home Assistant sliders stuck after a unit change",
    points: [
      "Changing a number's unit converted its value, min and max but not its step, so 0 to 22 kWh kept a step of 1000 and offered only 0.",
      "The step is now converted too, and the value keeps enough decimals to show each step. Temperatures keep their step, as before.",
      "Rounding noise no longer reaches the device. Tests go through whole ranges step by step, and Midea still sends the right value.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "0 to 22000 Wh in steps of 1000, shown in kWh" },
        { kind: "err", text: "0 to 22 kWh, still in steps of 1000" },
        { kind: "err", text: "the slider only offers 0" },
      ],
      after: [
        { kind: "cmd", text: "0 to 22000 Wh in steps of 1000, shown in kWh" },
        { kind: "ok", text: "0 to 22 kWh in steps of 1" },
      ],
    },
  },
  {
    project: "tidb",
    number: 75655,
    title: "dumpformat, lightning: fix rows lost after an empty Parquet row group",
    summary: "Stops TiDB's IMPORT INTO and Lightning from silently losing rows when a Parquet file has an empty row group in it.",
    status: "open",
    opened: "2026-12-28",
    fixes: 75590,
    tags: ["Go", "Databases", "Parquet", "Tests"],
    headline: "Fixed silent data loss in TiDB's Parquet imports",
    points: [
      "An empty row group, like pyarrow writes for an empty batch, was read as the end of the file, so all later rows were lost without an error.",
      "Empty row groups are now skipped before any data is read. Lightning also no longer panics on files with no rows or only NULLs.",
      "Added tests for empty row groups at the start, middle and end in all three read modes, and for files with no data.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "tidb-lightning imports a file with 8,000 rows" },
        { kind: "err", text: "2,000 rows arrive" },
        { kind: "err", text: "the import still reports success" },
      ],
      after: [
        { kind: "cmd", text: "tidb-lightning imports a file with 8,000 rows" },
        { kind: "ok", text: "all 8,000 rows arrive" },
      ],
    },
  },
  {
    project: "storybook",
    number: 38522,
    title: "CSF: Read object spreads when indexing stories",
    summary: "Lets Storybook's index read titles, tags and story filters that come from a shared object, which it used to ignore with no warning.",
    status: "open",
    opened: "2026-12-28",
    fixes: 38491,
    tags: ["TypeScript", "Static analysis", "Vitest", "Tests"],
    headline: "Made Storybook's index read shared story settings",
    points: [
      "A title, id or tags spread in from a shared object was ignored, so stories got the wrong title or went missing from tag filters.",
      "Spreads of objects in the same file are now read, and the last write wins, as at runtime. One it can't read logs a warning.",
      "The Vitest plugin picks its tests from the same data, so its tag filters see spreads too. Added 16 unit tests.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: 'const shared = { tags: ["critical"] }' },
        { kind: "cmd", text: "export const Primary = { ...shared }" },
        { kind: "err", text: "Primary is indexed without its tag" },
      ],
      after: [
        { kind: "cmd", text: 'const shared = { tags: ["critical"] }' },
        { kind: "cmd", text: "export const Primary = { ...shared }" },
        { kind: "ok", text: "Primary is indexed as critical" },
      ],
    },
  },
  {
    project: "home-assistant",
    number: 199940,
    title: "Fix backup dropping SQLite's locks on open databases",
    summary: "Keeps Home Assistant's history working after a backup, by writing the archive in a separate process so SQLite keeps its locks.",
    status: "open",
    opened: "2026-12-26",
    fixes: 199935,
    tags: ["Python", "SQLite", "Backups", "Concurrency", "Tests"],
    headline: "Stopped Home Assistant backups from breaking history",
    points: [
      "The backup opened and closed the live database inside Home Assistant. That drops SQLite's locks, so an older SQLite could break history.",
      "A separate process now writes the archive, so the locks stay. An unfinished archive never gets the name of a backup.",
      "Tests check that the locks survive a backup and that the database in it can be read. 363 backups in a row kept every lock.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "back up, then an older SQLite opens the database" },
        { kind: "err", text: "history: disk I/O error" },
        { kind: "err", text: "broken until a restart" },
      ],
      after: [
        { kind: "cmd", text: "back up, then an older SQLite opens the database" },
        { kind: "ok", text: "locks kept, history keeps working" },
      ],
    },
  },
  {
    project: "istio",
    number: 63590,
    title: "pilot: remove WorkloadEntry endpoints from Services that no longer select it",
    summary: "Takes a WorkloadEntry, such as a VM, out of its old Kubernetes Service when its labels change, so traffic no longer goes there.",
    status: "open",
    opened: "2026-12-24",
    fixes: 63589,
    tags: ["Go", "Kubernetes", "Networking", "Tests"],
    headline: "Fixed a stale endpoint in Istio after a label change",
    points: [
      "When a WorkloadEntry's labels changed, istiod refreshed only the Services matching the new ones, so the old Service kept the endpoint.",
      "Services that matched the old labels are now refreshed too, each only once. This also covers removing all the labels.",
      "Added six unit cases, five of which fail without the fix, and a test for the issue's own steps that fails without it too.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "WorkloadEntry label app: v1 becomes app: v2" },
        { kind: "out", text: "svc-v2 gets the endpoint" },
        { kind: "err", text: "svc-v1 still has it too" },
      ],
      after: [
        { kind: "cmd", text: "WorkloadEntry label app: v1 becomes app: v2" },
        { kind: "out", text: "svc-v2 gets the endpoint" },
        { kind: "ok", text: "svc-v1 drops it" },
      ],
    },
  },
  {
    project: "istio",
    number: 63586,
    title: "inject: resolve named prometheus.io/port annotations",
    summary: "Lets Istio's sidecar injector accept pods whose prometheus.io/port annotation holds a port name, which it had rejected since 1.31.",
    status: "merged",
    opened: "2026-12-24",
    merged: "2026-12-29",
    fixes: 63583,
    tags: ["Go", "Kubernetes", "Prometheus", "Tests"],
    headline: "Fixed Istio rejecting pods with a named metrics port",
    points: [
      "Since 1.31, a pod with a port name like http-metrics in prometheus.io/port was denied, so a workload could stay down after an upgrade.",
      "The name is now looked up in the pod's container ports. With no match, the pod is still created and serves only the proxy metrics.",
      "Added 11 unit cases. The named-port ones fail before the fix and pass after it.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: 'prometheus.io/port: "http-metrics"' },
        { kind: "err", text: 'denied: invalid port "http-metrics"' },
        { kind: "err", text: "the pod is never created" },
      ],
      after: [
        { kind: "cmd", text: 'prometheus.io/port: "http-metrics"' },
        { kind: "out", text: "http-metrics is container port 3100" },
        { kind: "ok", text: "pod created, metrics merged" },
      ],
    },
  },
  {
    project: "netty",
    number: 18986,
    title: "Allow GlobalEventExecutor to recover when starting its thread fails",
    summary: "Lets Netty's shared GlobalEventExecutor start its thread again after a failed start, so queued tasks run instead of waiting forever.",
    status: "merged",
    opened: "2026-12-23",
    merged: "2026-12-24",
    fixes: 18972,
    tags: ["Java", "Threads", "Concurrency", "Tests"],
    headline: "Fixed a Netty executor that could get stuck",
    points: [
      "If GlobalEventExecutor failed to start its thread once, say on an OutOfMemoryError, it never tried again and tasks only queued up.",
      "A failed start now resets its state and still throws the error, so the next task starts a thread and the queued ones run too.",
      "Added tests for a failed first start and a failed restart, covering both creating the thread and starting it.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "thread start fails once: OutOfMemoryError" },
        { kind: "cmd", text: "executor.execute(task)" },
        { kind: "err", text: "queued, never runs" },
      ],
      after: [
        { kind: "cmd", text: "thread start fails once: OutOfMemoryError" },
        { kind: "cmd", text: "executor.execute(task)" },
        { kind: "ok", text: "new thread, queued tasks run too" },
      ],
    },
  },
  {
    project: "grpc-java",
    number: 13257,
    title: "core: Set delegate before closing call on config selection failure",
    summary: "Stops a call from hanging when config selection fails and an interceptor, like OpenTelemetry's, uses the call inside onClose().",
    status: "open",
    opened: "2026-12-22",
    fixes: 13256,
    tags: ["Java", "gRPC", "Concurrency", "Tests"],
    headline: "Fixed a gRPC Java call that could hang",
    points: [
      "When config selection failed, onClose() could run before the call was ready, so an interceptor using it hit a NullPointerException.",
      "The app then never saw onClose() and the call hung. The call's delegate is now set before the close is scheduled.",
      "Added a test that uses the call inside onClose(). It fails before the fix and passes after it.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "config selection fails, onClose() calls getAttributes()" },
        { kind: "err", text: "NullPointerException" },
        { kind: "err", text: "the call never completes" },
      ],
      after: [
        { kind: "cmd", text: "config selection fails, onClose() calls getAttributes()" },
        { kind: "ok", text: "the app gets the error status" },
      ],
    },
  },
  {
    project: "quarkus",
    number: 59573,
    title: "Log client disconnects at debug level when Jackson writes the response",
    summary: "Stops Quarkus REST from logging an error with a full stack trace when a client disconnects while Jackson writes the response.",
    status: "open",
    opened: "2026-12-22",
    fixes: 59569,
    tags: ["Java", "REST", "Jackson", "Logging", "Tests"],
    headline: "Stopped logging client disconnects as errors",
    points: [
      "Jackson 3 wraps the stream's IOException, so a client that left mid-response was logged as an ERROR with a full stack trace.",
      "The REST Jackson writers now rethrow the stream's own IOException, for small and large responses, so it logs at DEBUG again.",
      "An IOException from the app's own code, like a getter, is still logged as an ERROR. Tests cover both.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "client disconnects mid-response" },
        { kind: "err", text: "ERROR HTTP Request to /items failed" },
        { kind: "err", text: "full stack trace in the log" },
      ],
      after: [
        { kind: "cmd", text: "client disconnects mid-response" },
        { kind: "ok", text: "DEBUG the client likely terminated the connection" },
      ],
    },
  },
  {
    project: "quarkus",
    number: 59557,
    title: "Fix NPE when reading a REST Client entity after the request context is closed",
    summary: "Fixes a crash in the Quarkus REST Client when a response is read as its request context closes, and keeps using your ObjectMapper.",
    status: "open",
    opened: "2026-12-22",
    fixes: 59542,
    tags: ["Java", "REST Client", "Jackson", "Concurrency", "Tests"],
    headline: "Fixed a race in the Quarkus REST Client",
    points: [
      "readEntity could run while another thread closed the request, so a value that passed its null check was null on the next read.",
      "The value is now read once. If it is already cleared, the same lookup still finds your registered ObjectMapper.",
      "Added a test that waits for the request to close, then reads the entity. It fails before the fix and passes after it.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "response.readEntity(User.class)" },
        { kind: "out", text: "request context closes on another thread" },
        { kind: "err", text: "NullPointerException" },
      ],
      after: [
        { kind: "cmd", text: "response.readEntity(User.class)" },
        { kind: "out", text: "request context closes on another thread" },
        { kind: "ok", text: "entity read with your ObjectMapper" },
      ],
    },
  },
  {
    project: "quarkus",
    number: 59554,
    title: "Fix dev mode class loader leak from firstRunOnly close tasks",
    summary: "Stops Quarkus dev mode from keeping one more old class loader in memory on every live reload, by adding its cleanup tasks only once.",
    status: "open",
    opened: "2026-12-22",
    fixes: 59551,
    tags: ["Java", "Dev mode", "Class loading", "Tests"],
    headline: "Fixed a memory leak in Quarkus dev mode",
    points: [
      "A check was the wrong way round: every live reload added its cleanup tasks again and kept the old class loader until dev mode stopped.",
      "Those tasks are now added once, on the first start. The REST Client proxy is still closed if a later reload turns it on.",
      "Added tests for the check across a start and two reloads, and for that proxy. They fail without the fix.",
    ],
    showcase: {
      before: [
        { kind: "cmd", text: "quarkus dev, then live reloads" },
        { kind: "err", text: "one more class loader kept per reload" },
      ],
      after: [
        { kind: "cmd", text: "quarkus dev, then live reloads" },
        { kind: "ok", text: "cleanup added once, nothing piles up" },
      ],
    },
  },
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

/** Projects with a pull request of this status, the one with the most first. */
function projectsWith(status: Contribution["status"], list: readonly Contribution[]): OssProject[] {
  const count = (p: OssProject) => list.filter((c) => c.project === p.id && c.status === status).length;
  return ossProjects.filter((p) => count(p) > 0).sort((a, b) => count(b) - count(a) || starCount(b.stars) - starCount(a.stars));
}

/** Projects that have merged at least one of his pull requests, each once. */
export const mergedProjects = (list: readonly Contribution[] = contributions): OssProject[] => projectsWith("merged", list);

/** Projects where a pull request is in review and none is merged yet. */
export function reviewingProjects(list: readonly Contribution[] = contributions): OssProject[] {
  const merged = new Set(mergedProjects(list).map((p) => p.id));
  return projectsWith("open", list).filter((p) => !merged.has(p.id));
}

/** The counts on the page. `stars` covers merged projects only and is rounded down: 89,800 reads "89k+". */
export function openSourceStats(list: readonly Contribution[] = contributions) {
  const projects = mergedProjects(list);
  const stars = projects.reduce((sum, p) => sum + starCount(p.stars), 0);
  return {
    pulls: list.length,
    merged: list.filter((c) => c.status === "merged").length,
    open: list.filter((c) => c.status === "open").length,
    mergedProjects: projects.length,
    stars: stars >= 1000 ? `${Math.floor(stars / 1000)}k+` : String(stars),
  };
}
