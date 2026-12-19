import { describe, expect, it } from 'vitest';
import { DEFEND_LIFECYCLE_DECISION_V2, getDefendMigrationGuidance } from '../src/v2-lifecycle-notice.js';

describe('dsh-defend v2 lifecycle notice', () => {
  it('points to dsh-security-pack as the consolidation flagship', () => {
    expect(DEFEND_LIFECYCLE_DECISION_V2.targetFlagshipPackage).toBe('dsh-security-pack');
    expect(getDefendMigrationGuidance()).toContain('dsh-security-pack');
  });
});
