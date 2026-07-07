import { FLAG_DEFS } from './services/feature-visibility.service';
import {
  FEATURE_VISIBILITY_GROUP_DEFINITIONS,
  buildFeatureVisibilityGroups,
  collectExplicitGroupKeys,
  findGroupedAncestor,
} from './feature-visibility-groups';

describe('feature-visibility-groups', () => {
  it('should assign every registered flag to a UI group explicitly or via a grouped parent', () => {
    const explicitKeys = collectExplicitGroupKeys();
    const unassigned = FLAG_DEFS
      .map((flag) => flag.key)
      .filter((key) => !explicitKeys.has(key) && !findGroupedAncestor(key, explicitKeys));

    expect(unassigned).toEqual([]);
  });

  it('should place workshop overview sub-flags in the Workshop Overview group', () => {
    const groups = buildFeatureVisibilityGroups(FLAG_DEFS.map((flag) => ({ ...flag, visible: true })));
    const workshopGroup = groups.find((group) => group.id === 'workshop-overview');

    expect(workshopGroup).toBeDefined();
    expect(workshopGroup?.flags.map((flag) => flag.key)).toContain('workshopOverviewKanban');
    expect(groups.some((group) => group.id === 'other')).toBe(false);
  });

  it('should keep scenario flags in the Scenarios group', () => {
    const groups = buildFeatureVisibilityGroups(FLAG_DEFS.map((flag) => ({ ...flag, visible: true })));
    const scenariosGroup = groups.find((group) => group.id === 'scenarios');

    expect(scenariosGroup?.flags.map((flag) => flag.key)).toEqual(
      expect.arrayContaining(['viewerNewModelDemo', 'viewerOutdatedModelDemo']),
    );
  });

  it('should define a group id for every configured section', () => {
    const ids = FEATURE_VISIBILITY_GROUP_DEFINITIONS.map((group) => group.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
