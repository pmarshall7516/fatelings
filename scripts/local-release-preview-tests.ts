import {
  isLocalCatalogPreview,
  resolveLocalServerCompatibilityIdentity,
  shouldUseAuthoritativeLocalChallengeRuntime,
  shouldSyncLocalServerCompatibility,
} from "../src/lib/local-release-preview.js";

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const initial = {
  version: "1.0.0",
  catalogReleaseId: "2026.08.22.1",
  protocol: "1",
};
const active = {
  version: "1.0.2",
  catalogReleaseId: "2026.08.23.1",
  clientProtocolVersion: 1,
};

check(
  JSON.stringify(resolveLocalServerCompatibilityIdentity(initial, active)) ===
    JSON.stringify({ version: "1.0.2", catalogReleaseId: "2026.08.23.1", protocol: "1" }),
  "A local client must use the active server Game Update identity for RPC compatibility.",
);
check(
  JSON.stringify(resolveLocalServerCompatibilityIdentity(initial, null)) === JSON.stringify(initial),
  "A local client must retain its configured identity when no Game Update is active.",
);
check(isLocalCatalogPreview("local", true), "The local exact-Catalog launcher must enable preview mode.");
check(!isLocalCatalogPreview("stable", true), "Stable builds must never enable local Catalog preview mode.");
check(
  shouldSyncLocalServerCompatibility("local"),
  "Packaged Local clients must sync the active server identity before authentication.",
);
check(
  !shouldSyncLocalServerCompatibility("stable"),
  "Stable clients must retain the fail-closed update gate.",
);
check(
  shouldUseAuthoritativeLocalChallengeRuntime("local", true, "2026.08.23.1", "2026.08.23.1"),
  "An exact-release Local build must send challenge progress through the local player database so completed challenges grant collectibles.",
);
check(
  !shouldUseAuthoritativeLocalChallengeRuntime("local", true, "2026.09.10.1", "2026.08.23.1"),
  "A candidate Catalog must keep browser-only challenge preview when the local player database is on a different release.",
);
check(
  !shouldUseAuthoritativeLocalChallengeRuntime("local", true, "2026.09.10.1", null),
  "A Local build without a known server release must not guess that its challenge runtime is authoritative.",
);
check(
  !shouldUseAuthoritativeLocalChallengeRuntime("stable", true, "2026.08.23.1", "2026.08.23.1"),
  "Stable builds must not enter the Local challenge runtime branch.",
);

console.log("Local release preview compatibility contract passed.");
