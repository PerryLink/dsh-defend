export const DEFEND_LIFECYCLE_DECISION_V2 = {
  package: 'dsh-defend',
  status: 'frozen-merging-into-flagship',
  targetFlagshipPackage: 'dsh-security-pack',
  migratedRuleCount: 62,
} as const;

export function getDefendMigrationGuidance(): string {
  return 'dsh-defend runtime prompt-injection and jailbreak rules (62 rules) are consolidated into dsh-security-pack under v2.0.';
}
