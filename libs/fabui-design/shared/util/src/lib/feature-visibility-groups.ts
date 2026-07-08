import {
  FeatureFlagKey,
  FeatureFlagViewModel,
  getParentFlag,
} from './services/feature-visibility.service';

export interface FeatureVisibilityVariantGroupDefinition {
  label: string;
  description?: string;
  keys: FeatureFlagKey[];
}

export interface FeatureVisibilityGroupSectionDefinition {
  label: string;
  keys: FeatureFlagKey[];
}

export interface FeatureVisibilityGroupDefinition {
  id: string;
  label: string;
  description?: string;
  isScenarios?: boolean;
  keys: FeatureFlagKey[];
  variantGroups?: FeatureVisibilityVariantGroupDefinition[];
  sections?: FeatureVisibilityGroupSectionDefinition[];
}

export interface FeatureVisibilityVariantGroupViewModel {
  label: string;
  description?: string;
  flags: FeatureFlagViewModel[];
}

export interface FeatureVisibilitySectionViewModel {
  label: string;
  flags: FeatureFlagViewModel[];
}

export interface FeatureVisibilityGroupViewModel {
  id: string;
  label: string;
  description?: string;
  isScenarios: boolean;
  flags: FeatureFlagViewModel[];
  variantGroups: FeatureVisibilityVariantGroupViewModel[];
  sections: FeatureVisibilitySectionViewModel[];
  totalCount: number;
}

type AncestorPlacement =
  | { type: 'direct'; groupIndex: number }
  | { type: 'section'; groupIndex: number; sectionIndex: number }
  | { type: 'variant'; groupIndex: number; variantIndex: number };

export const FEATURE_VISIBILITY_GROUP_DEFINITIONS: readonly FeatureVisibilityGroupDefinition[] = [
  {
    id: 'home-layout',
    label: 'Home + Layout',
    keys: ['homePage', 'homeStats', 'homeActiveProjects', 'homeActiveWorkPackages', 'homeIssuesWidget', 'homeIssuesContent', 'navbarNotifications'],
  },
  {
    id: 'projects',
    label: 'Projects',
    keys: [
      'projectsPage',
      'projectsToolbarPanel',
      'projectsSideFilters',
      'projectsSettings',
      'projectsFilterBar',
      'projectsCardView',
      'projectsTableView',
      'projectsCardEdit',
      'projectsCardPreview',
      'projectDetails',
      'projectDetailsDashboard',
      'projectDetailsDashboardStatusBanner',
      'projectDetailsDashboardStats',
      'projectDetailsDashboardWorkPackages',
      'projectDetailsDashboard3dModels',
      'projectDetailsCorsaViews',
      'projectDetailsFilesTab',
      'projectDetailsWorkPackages',
      'projectDetailsBomTab',
      'projectDetailsActivityTab',
      'projectDetailsInfoPanel',
      'projectDetailsEdit',
      'projectSettingsIntegrations',
    ],
  },
  {
    id: 'project-wizard',
    label: 'Project Wizard',
    keys: ['projectCreate', 'projectWizardDecisionPage', 'projectWizardConnectExisting', 'projectWizardIntegrations', 'projectWizardTags', 'projectWizardLocation', 'projectWizardContacts'],
  },
  {
    id: 'project-settings',
    label: 'Project Settings',
    keys: [
      'projectSettings',
      'projectSettingsGeneral',
      'projectSettingsLocation',
      'projectSettingsKeyContacts',
      'projectSettingsTags',
      'projectSettingsMoreDetails',
      'projectSettingsNotifications',
      'projectSettingsDangerZone',
    ],
  },
  {
    id: 'work-packages',
    label: 'Work Packages',
    keys: [
      'workPackagesPage',
      'workPackagesToolbarPanel',
      'workPackagesCreate',
      'workPackagesFilterToolbar',
      'workPackagesSettingsToolbar',
      'workPackagesFilterBar',
      'workPackagesTableView',
      'workPackagesBoardView',
      'workPackagesReleaseToShop',
      'workPackagesEdit',
      'workPackagesDelete',
    ],
  },
  {
    id: 'viewer-3d',
    label: 'Viewer 3D',
    keys: [
      'viewer3d',
      'viewerAssembliesPanel',
      'viewerWorkPackagesPanel',
      'viewerProjectDataPanel',
      'viewerBomTab',
      'viewerFiltersTab',
      'viewerAppearanceTab',
    ],
    variantGroups: [
      {
        label: 'Ingestion Mode',
        description: 'At most one ingestion mode can be active at a time. Enabling one disables the other.',
        keys: ['viewerModelIngestion', 'viewerSimplifiedIngestion'],
      },
    ],
  },
  {
    id: 'shop-floor',
    label: 'Shop Floor',
    keys: ['shopFloor', 'shopFloorKanban', 'shopFloorFocusView', 'shopFloorFiltersPanel'],
  },
  {
    id: 'settings',
    label: 'Settings',
    keys: [],
    sections: [
      {
        label: 'General',
        keys: [
          'settingsPage',
          'settingsProfile',
          'settingsPreferences',
          'settingsDevPreferences',
          'settingsProjectDataSource',
          'settingsExtraMockProjects',
          'settingsViewerMode',
          'settingsShopFloorMode',
          'settingsNotifications',
          'settingsSecurity',
        ],
      },
      {
        label: 'Shop Setup',
        keys: [
          'settingsShopSetup',
          'settingsShopStructure',
          'settingsRoutingRules',
          'settingsWorkflows',
          'settingsTeamMembers',
          'settingsCheckpointPool',
          'settingsWorkflowBuilder',
        ],
      },
      {
        label: 'Users & Roles',
        keys: [
          'settingsUsersRoles',
          'settingsUsers',
          'settingsRolesPermissions',
          'settingsPermissionsMatrix',
          'settingsLicensing',
        ],
      },
      {
        label: 'Standards',
        keys: [
          'settingsStandards',
          'settingsTags',
          'settingsTagStorybook',
          'settingsTemplates',
        ],
      },
      {
        label: 'System Integrations',
        keys: [
          'settingsIntegrations',
          'settingsCadBim',
          'settingsTrimbleConnect',
          'settingsProjectSight',
        ],
      },
      {
        label: 'AI Configuration',
        keys: [
          'settingsAiConfig',
          'settingsAiFeatures',
          'settingsAiBehavior',
          'settingsAiTraining',
          'settingsAiApi',
        ],
      },
      {
        label: 'Advanced',
        keys: [
          'featureVisibilityControls',
          'settingsBackupRecovery',
        ],
      },
    ],
  },
  {
    id: 'workshop-overview',
    label: 'Workshop Overview',
    keys: [
      'workshopOverview',
      'workshopOverviewFilters',
      'workshopOverviewBottlenecks',
      'workshopOverviewDetailPanel',
      'workshopOverviewKanban',
    ],
  },
  {
    id: 'standalone-routes',
    label: 'Standalone Routes',
    keys: ['focus', 'uiComponentsDemo'],
  },
  {
    id: 'scenarios',
    label: 'Scenarios',
    description: 'Demo hooks that simulate product states for previewing features before they are fully implemented. Can be included in deployment presets for stakeholder demos.',
    isScenarios: true,
    keys: ['viewerNewModelDemo', 'viewerOutdatedModelDemo'],
  },
];

export function collectExplicitGroupKeys(
  groups: readonly FeatureVisibilityGroupDefinition[] = FEATURE_VISIBILITY_GROUP_DEFINITIONS,
): Set<FeatureFlagKey> {
  const keys = new Set<FeatureFlagKey>();
  for (const group of groups) {
    for (const key of group.keys) {
      keys.add(key);
    }
    for (const variantGroup of group.variantGroups ?? []) {
      for (const key of variantGroup.keys) {
        keys.add(key);
      }
    }
    for (const section of group.sections ?? []) {
      for (const key of section.keys) {
        keys.add(key);
      }
    }
  }
  return keys;
}

/** Walks FLAG_DEPENDENCIES until it finds an ancestor listed in the settings UI groups. */
export function findGroupedAncestor(
  key: FeatureFlagKey,
  explicitKeys: ReadonlySet<FeatureFlagKey> = collectExplicitGroupKeys(),
): FeatureFlagKey | null {
  let current: FeatureFlagKey | null = key;
  while (current) {
    const parent = getParentFlag(current);
    if (!parent) {
      return null;
    }
    if (explicitKeys.has(parent)) {
      return parent;
    }
    current = parent;
  }
  return null;
}

function buildAncestorPlacementMap(
  definitions: readonly FeatureVisibilityGroupDefinition[],
): Map<FeatureFlagKey, AncestorPlacement> {
  const map = new Map<FeatureFlagKey, AncestorPlacement>();
  definitions.forEach((group, groupIndex) => {
    for (const key of group.keys) {
      map.set(key, { type: 'direct', groupIndex });
    }
    group.sections?.forEach((section, sectionIndex) => {
      for (const key of section.keys) {
        map.set(key, { type: 'section', groupIndex, sectionIndex });
      }
    });
    group.variantGroups?.forEach((variantGroup, variantIndex) => {
      for (const key of variantGroup.keys) {
        map.set(key, { type: 'variant', groupIndex, variantIndex });
      }
    });
  });
  return map;
}

export function buildFeatureVisibilityGroups(
  flags: readonly FeatureFlagViewModel[],
  definitions: readonly FeatureVisibilityGroupDefinition[] = FEATURE_VISIBILITY_GROUP_DEFINITIONS,
): FeatureVisibilityGroupViewModel[] {
  const byKey = new Map(flags.map((flag) => [flag.key, flag]));
  const ancestorPlacement = buildAncestorPlacementMap(definitions);
  const assignedKeys = new Set<FeatureFlagKey>();

  const groups = definitions.map((group) => {
    const directFlags = group.keys
      .map((key) => byKey.get(key))
      .filter((flag): flag is FeatureFlagViewModel => !!flag);
    directFlags.forEach((flag) => assignedKeys.add(flag.key));

    const variantGroups = (group.variantGroups ?? [])
      .map((variantGroup) => {
        const variantFlags = variantGroup.keys
          .map((key) => byKey.get(key))
          .filter((flag): flag is FeatureFlagViewModel => !!flag);
        variantFlags.forEach((flag) => assignedKeys.add(flag.key));
        return {
          label: variantGroup.label,
          description: variantGroup.description,
          flags: variantFlags,
        };
      })
      .filter((variantGroup) => variantGroup.flags.length > 0);

    const sections = (group.sections ?? [])
      .map((section) => {
        const sectionFlags = section.keys
          .map((key) => byKey.get(key))
          .filter((flag): flag is FeatureFlagViewModel => !!flag);
        sectionFlags.forEach((flag) => assignedKeys.add(flag.key));
        return {
          label: section.label,
          flags: sectionFlags,
        };
      })
      .filter((section) => section.flags.length > 0);

    return {
      id: group.id,
      label: group.label,
      description: group.description,
      isScenarios: group.isScenarios ?? false,
      flags: directFlags,
      variantGroups,
      sections,
      totalCount: 0,
    };
  });

  const placeByAncestor = (flag: FeatureFlagViewModel, ancestorKey: FeatureFlagKey): void => {
    const placement = ancestorPlacement.get(ancestorKey);
    if (!placement) {
      return;
    }

    const group = groups[placement.groupIndex];
    if (placement.type === 'direct') {
      group.flags.push(flag);
    } else if (placement.type === 'section') {
      group.sections[placement.sectionIndex]?.flags.push(flag);
    } else {
      group.variantGroups[placement.variantIndex]?.flags.push(flag);
    }
    assignedKeys.add(flag.key);
  };

  for (const flag of flags) {
    if (assignedKeys.has(flag.key)) {
      continue;
    }
    const ancestor = findGroupedAncestor(flag.key);
    if (ancestor) {
      placeByAncestor(flag, ancestor);
    }
  }

  const grouped = groups
    .map((group) => ({
      ...group,
      totalCount:
        group.flags.length
        + group.variantGroups.length
        + group.sections.reduce((sum, section) => sum + section.flags.length, 0),
    }))
    .filter((group) => group.totalCount > 0);

  const ungrouped = flags.filter((flag) => !assignedKeys.has(flag.key));
  if (ungrouped.length > 0) {
    grouped.push({
      id: 'other',
      label: 'Other',
      description: undefined,
      isScenarios: false,
      flags: ungrouped,
      variantGroups: [],
      sections: [],
      totalCount: ungrouped.length,
    });
  }

  return grouped;
}
