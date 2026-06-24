import type { IFabItem } from '../models/assembly.model';
import { getNextWorkPackageColor } from '../models/assembly.model';

/**
 * Parse Trimble Connect / Web3D property sets into IFabItem work packages (C2F-style).
 * Shared by ViewerIntegrationService and headless flows (e.g. background viewer on Home).
 */
export function parseWorkPackagesFromPropertySets(propertySets: any[], modelId: string): IFabItem[] {
  const workPackages: IFabItem[] = [];

  if (!propertySets || propertySets.length === 0) {
    return workPackages;
  }

  const WP_PSET_NAMES = ['FAB_WorkPackage', 'FAB_WP', 'WorkPackage', 'Work_Package', 'WP'];

  const wpPropertySets = propertySets.filter((ps: any) => {
    const name = (ps.name || ps.setName || ps.propertySetName || '').trim();
    if (!name) return false;

    if (WP_PSET_NAMES.some((n) => name === n || name === `${n}_${modelId}`)) {
      return true;
    }

    const lowerName = name.toLowerCase();
    return (
      lowerName.includes('workpackage') ||
      lowerName.includes('work_package') ||
      (lowerName.includes('fab') && lowerName.includes('work')) ||
      lowerName === 'wp' ||
      lowerName.startsWith('wp_')
    );
  });

  for (const pset of wpPropertySets) {
    try {
      const properties = pset.properties || pset.data || pset.values || {};

      const wpId =
        properties.workPackageId ||
        properties.id ||
        properties.wpId ||
        properties.guid ||
        pset.id ||
        `wp-${Date.now()}-${Math.random()}`;

      const name =
        properties.name ||
        properties.workPackageName ||
        properties.wpName ||
        properties.displayName ||
        `Work Package ${String(wpId).substring(0, 8)}`;

      const description = properties.description || properties.desc || properties.notes || undefined;
      const status = properties.status || properties.wpStatus || 'Active';
      const createdBy = properties.createdBy || properties.createdByUser || undefined;
      const createdDate = properties.createdDate || properties.createdAt || undefined;

      const usedColors = workPackages.map((wp) => wp.workPackageColor).filter(Boolean) as string[];
      const wpColor = properties.color || properties.workPackageColor || getNextWorkPackageColor(usedColors);

      const workPackage: IFabItem = {
        fabItemType: 'wp',
        id: `${modelId}::${String(wpId)}`,
        name: String(name),
        description: description ? String(description) : undefined,
        workPackageColor: String(wpColor),
        fabDataWorkPackage: {
          status: String(status),
        },
        createdBy: createdBy ? String(createdBy) : undefined,
        createdDate: createdDate ? new Date(createdDate) : undefined,
        modelInfo: {
          modelId: modelId,
          versionId: pset.versionId || '',
          name: pset.modelName || modelId,
          isLoaded: true,
        },
      };

      workPackages.push(workPackage);
    } catch {
      // Skip malformed psets
    }
  }

  return workPackages;
}
