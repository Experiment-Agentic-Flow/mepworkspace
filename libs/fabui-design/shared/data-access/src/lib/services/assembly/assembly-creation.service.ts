/**
 * Assembly Creation Service
 *
 * Core business logic for creating and managing assemblys.
 * This service handles:
 * - Assembly creation from selected elements
 * - Assembly preview generation
 * - Assembly validation
 * - Naming and numbering
 */

import { Injectable, inject } from '@angular/core';
import {
  AlgXYZ,
  Bound3d,
  getBound3d,
  getBoundCenter,
  getBoundDimensions,
  XYZ,
} from '../../util/geometry';
import { BaseMath } from '../../util/geometry/base-math';
import {
  DomainType,
  FabItemHelper,
  getNextAssemblyColor,
  IFabItem,
  PartInfo,
  PartType,
  AssemblyCreateRequest,
  AssemblyCreateResult,
  AssemblyPreview,
  AssemblyStatusType,
  AssemblySuggestion,
} from '../../models';
import { RunBuilderService } from './run-builder.service';

// ============================================
// TYPES
// ============================================

export interface AssemblyValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ElementInfo {
  id: string;
  externalId: string;
  domain: DomainType;
  partType: PartType;
  boundingBox: Bound3d;
  weight?: number;
  connections?: Array<{
    point: XYZ;
    direction: XYZ;
    connectedId?: string;
    width: number;
    height: number;
  }>;
  properties?: Record<string, unknown>;
}

// ============================================
// SERVICE
// ============================================

@Injectable({ providedIn: 'root' })
export class AssemblyCreationService {
  private runBuilder = inject(RunBuilderService);

  // ============================================
  // ASSEMBLY PREVIEW
  // ============================================

  /**
   * Generate a preview of what a assembly would look like from selected elements
   */
  generatePreview(
    elements: ElementInfo[],
    domain: DomainType
  ): AssemblyPreview {
    if (elements.length === 0) {
      return {
        elementIds: [],
        elementCount: 0,
        estimatedWeight: 0,
        dimensions: { min: AlgXYZ.Zero, max: AlgXYZ.Zero },
        suggestedName: '',
        parts: [],
      };
    }

    // Get element IDs
    const elementIds = elements.map((e) => e.externalId);

    // Calculate bounding box
    const allPoints: XYZ[] = [];
    elements.forEach((e) => {
      allPoints.push(e.boundingBox.min);
      allPoints.push(e.boundingBox.max);
    });
    const dimensions = getBound3d(allPoints);

    // Calculate estimated weight
    const estimatedWeight = elements.reduce(
      (sum, e) => sum + (e.weight || 0),
      0
    );

    // Convert to PartInfo for the preview
    const parts: PartInfo[] = elements.map((e) => ({
      id: e.id,
      externalId: e.externalId,
      domain: e.domain,
      partType: e.partType,
      connections:
        e.connections?.map((c, i) => ({
          index: i,
          point: c.point,
          direction: c.direction,
          profileType: 'round' as const,
          connectedId: c.connectedId,
          width: c.width,
          height: c.height,
        })) || [],
      boundingBox: e.boundingBox,
    }));

    // Generate suggested name
    const suggestedName = this.generateAssemblyName(domain, elements.length);

    return {
      elementIds,
      elementCount: elements.length,
      estimatedWeight,
      dimensions,
      suggestedName,
      parts,
    };
  }

  // ============================================
  // ASSEMBLY CREATION
  // ============================================

  /**
   * Create a new assembly from the request
   */
  createAssembly(
    request: AssemblyCreateRequest,
    existingAssemblies: IFabItem[],
    elements: ElementInfo[]
  ): AssemblyCreateResult {
    // Validate the request
    const validation = this.validateAssemblyCreation(
      request,
      existingAssemblies,
      elements
    );
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors.join('; '),
      };
    }

    // Generate unique ID
    const assemblyId = FabItemHelper.generateId();

    // Get a color for the new assembly
    const usedColors = existingAssemblies
      .map((s) => s.assemblyColor)
      .filter((c): c is string => !!c);
    const assemblyColor = request.color || getNextAssemblyColor(usedColors);

    // Calculate dimensions
    const allPoints: XYZ[] = [];
    elements.forEach((e) => {
      allPoints.push(e.boundingBox.min);
      allPoints.push(e.boundingBox.max);
    });
    const dimensions = getBound3d(allPoints);

    // Calculate total weight
    const totalWeight = elements.reduce((sum, e) => sum + (e.weight || 0), 0);

    // Create the assembly item
    const assembly: IFabItem = {
      fabItemType: 'assembly',
      id: assemblyId,
      name: request.name,
      domain: request.domain,
      itemIds: request.elementIds,
      assemblyColor,
      isColorized: false,
      isTagged: false,
      fabDataAssembly: {
        ready: false,
        assemblyStatus: AssemblyStatusType.None,
      },
      workPackageId: request.workPackageId,
      createdDate: new Date(),
      totalWeight,
      dimensions,
      partCount: elements.length,
    };

    return {
      success: true,
      assemblyId,
      assembly,
    };
  }

  // ============================================
  // VALIDATION
  // ============================================

  /**
   * Validate assembly creation request
   */
  validateAssemblyCreation(
    request: AssemblyCreateRequest,
    existingAssemblies: IFabItem[],
    elements: ElementInfo[]
  ): AssemblyValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check name
    if (!request.name || request.name.trim().length === 0) {
      errors.push('Assembly name is required');
    } else if (request.name.length > 100) {
      errors.push('Assembly name is too long (max 100 characters)');
    }

    // Check for duplicate names
    const nameExists = existingAssemblies.some(
      (s) => s.name.toLowerCase() === request.name.toLowerCase()
    );
    if (nameExists) {
      errors.push(`An assembly named "${request.name}" already exists`);
    }

    // Check element IDs
    if (!request.elementIds || request.elementIds.length === 0) {
      errors.push('At least one element must be selected');
    }

    // Check if elements are already in other assemblies
    const elementsInOtherAssemblies = this.findElementsInAssemblies(
      request.elementIds,
      existingAssemblies
    );
    if (elementsInOtherAssemblies.length > 0) {
      warnings.push(
        `${elementsInOtherAssemblies.length} element(s) are already assigned to other assemblies`
      );
    }

    // Check cross-work-package constraint:
    // Assembly creation must be restricted to components within a single Work Package boundary
    const workPackageIds = this.findWorkPackagesForElements(
      request.elementIds,
      existingAssemblies
    );
    if (workPackageIds.size > 1) {
      errors.push(
        'Selected elements belong to different Work Packages. Assembly creation must be restricted to a single Work Package boundary.'
      );
    }

    // If the form specifies a work package, check it doesn't conflict with
    // the work package that selected elements already belong to
    if (request.workPackageId && workPackageIds.size === 1) {
      const existingWpId = [...workPackageIds][0];
      if (existingWpId !== request.workPackageId) {
        errors.push(
          'The selected Work Package conflicts with the Work Package that some selected elements already belong to.'
        );
      }
    }

    // Check domain consistency
    const domains = new Set(elements.map((e) => e.domain));
    if (domains.size > 1) {
      warnings.push('Selected elements span multiple domains');
    }

    // Check connectivity (should all be connected)
    // This is a simplified check - full check would use RunBuilder
    if (elements.length > 1) {
      const hasConnections = elements.some(
        (e) => e.connections && e.connections.length > 0
      );
      if (!hasConnections) {
        warnings.push('Elements may not be connected');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Find which elements are already in existing assemblies
   */
  private findElementsInAssemblies(
    elementIds: string[],
    existingAssemblies: IFabItem[]
  ): string[] {
    const result: string[] = [];
    const existingElementIds = new Set<string>();

    existingAssemblies.forEach((assembly) => {
      assembly.itemIds?.forEach((id) => existingElementIds.add(id));
    });

    elementIds.forEach((id) => {
      if (existingElementIds.has(id)) {
        result.push(id);
      }
    });

    return result;
  }

  /**
   * Find distinct work package IDs for the given elements by checking
   * which assemblies they belong to and collecting the non-null workPackageIds.
   * Returns only distinct, non-null work package IDs.
   */
  private findWorkPackagesForElements(
    elementIds: string[],
    existingAssemblies: IFabItem[]
  ): Set<string> {
    const wpIds = new Set<string>();
    const elementIdSet = new Set(elementIds);

    for (const assembly of existingAssemblies) {
      if (!assembly.workPackageId || !assembly.itemIds) continue;

      // Check if any of the selected elements belong to this assembly
      const hasOverlap = assembly.itemIds.some((id) => elementIdSet.has(id));
      if (hasOverlap) {
        wpIds.add(assembly.workPackageId);
      }
    }

    return wpIds;
  }

  // ============================================
  // NAMING
  // ============================================

  /**
   * Generate a default assembly name
   */
  generateAssemblyName(domain: DomainType, elementCount: number): string {
    const prefix = this.getDomainPrefix(domain);
    const timestamp = Date.now().toString(36).toUpperCase().slice(-4);
    return `${prefix}-${timestamp}`;
  }

  /**
   * Generate a sequential assembly name
   */
  generateSequentialName(
    domain: DomainType,
    existingAssemblies: IFabItem[],
    path?: string[]
  ): string {
    const prefix = this.getDomainPrefix(domain);
    const pathPrefix = path && path.length > 0 ? `${path.join('-')}-` : '';

    // Find the highest existing number
    let maxNumber = 0;
    const pattern = new RegExp(`^${prefix}-${pathPrefix}(\\d+)$`, 'i');

    existingAssemblies.forEach((assembly) => {
      const match = assembly.name.match(pattern);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNumber) {
          maxNumber = num;
        }
      }
    });

    const nextNumber = (maxNumber + 1).toString().padStart(3, '0');
    return `${prefix}-${pathPrefix}${nextNumber}`;
  }

  private getDomainPrefix(domain: DomainType): string {
    switch (domain) {
      case DomainType.Pipe:
        return 'HW';
      case DomainType.Duct:
        return 'SA';
      case DomainType.Electrical:
        return 'PW';
      default:
        return 'ASSEMBLY';
    }
  }

  // ============================================
  // ASSEMBLY SUGGESTIONS
  // ============================================

  /**
   * Generate assembly suggestions from available elements
   */
  generateSuggestions(
    elements: ElementInfo[],
    domain: DomainType,
    existingAssemblies: IFabItem[]
  ): AssemblySuggestion[] {
    if (elements.length === 0) {
      return [];
    }

    // Get existing element IDs to exclude
    const existingElementIds = new Set<string>();
    existingAssemblies.forEach((assembly) => {
      assembly.itemIds?.forEach((id) => existingElementIds.add(id));
    });

    // Filter to available elements
    const availableElements = elements.filter(
      (e) => !existingElementIds.has(e.externalId)
    );

    if (availableElements.length === 0) {
      return [];
    }

    // Convert to PartInfo for run analysis
    const parts: PartInfo[] = availableElements.map((e) => ({
      id: e.id,
      externalId: e.externalId,
      domain: e.domain,
      partType: e.partType,
      connections:
        e.connections?.map((c, i) => ({
          index: i,
          point: c.point,
          direction: c.direction,
          profileType: 'round' as const,
          connectedId: c.connectedId,
          width: c.width,
          height: c.height,
        })) || [],
    }));

    // Analyze runs to find connected groups
    const analysis = this.runBuilder.analyzeRuns(parts);

    // Convert each connected group to a suggestion
    const suggestions: AssemblySuggestion[] = analysis.connectedGroups
      .filter((group) => group.length > 0)
      .map((group, index) => {
        const groupElements = group
          .map((part) =>
            availableElements.find((e) => e.externalId === part.externalId)
          )
          .filter((e): e is ElementInfo => !!e);

        const preview = this.generatePreview(groupElements, domain);

        return {
          elementIds: group.map((p) => p.externalId),
          confidence: this.calculateConfidence(group),
          reason: this.getGroupReason(group),
          preview,
        };
      })
      .sort((a, b) => b.confidence - a.confidence);

    return suggestions;
  }

  /**
   * Calculate confidence score for a suggested group
   */
  private calculateConfidence(group: PartInfo[]): number {
    // Base confidence
    let confidence = 50;

    // More parts = higher confidence (up to a point)
    confidence += Math.min(group.length * 5, 30);

    // Check connectivity
    const connectedParts = group.filter(
      (p) =>
        p.connections.length > 0 &&
        p.connections.some((c) => c.connectedId)
    );
    const connectivityRatio = connectedParts.length / group.length;
    confidence += connectivityRatio * 20;

    return Math.min(confidence, 100);
  }

  /**
   * Get a human-readable reason for the suggestion
   */
  private getGroupReason(group: PartInfo[]): string {
    const partTypes = new Set(group.map((p) => p.partType));

    if (group.length === 1) {
      return 'Single element';
    }

    // Check if it's a straight run
    const straightCount = group.filter(
      (p) => p.partType === 'straight'
    ).length;
    if (straightCount > group.length * 0.7) {
      return 'Straight pipe run';
    }

    // Check if it has fittings
    if (partTypes.has('elbow') || partTypes.has('tee')) {
      return 'Connected pipe run with fittings';
    }

    return 'Connected elements';
  }

  // ============================================
  // DIMENSION CALCULATIONS
  // ============================================

  /**
   * Get overall dimensions from elements
   */
  getOverallDimensions(elements: ElementInfo[]): {
    length: number;
    width: number;
    height: number;
    center: XYZ;
  } {
    if (elements.length === 0) {
      return { length: 0, width: 0, height: 0, center: AlgXYZ.Zero };
    }

    const allPoints: XYZ[] = [];
    elements.forEach((e) => {
      allPoints.push(e.boundingBox.min);
      allPoints.push(e.boundingBox.max);
    });

    const bounds = getBound3d(allPoints);
    const dims = getBoundDimensions(bounds);
    const center = getBoundCenter(bounds);

    return {
      length: dims.x,
      width: dims.y,
      height: dims.z,
      center,
    };
  }

  /**
   * Format dimension for display (converts to imperial or metric)
   */
  formatDimension(mmValue: number, unit: 'imperial' | 'metric'): string {
    if (unit === 'imperial') {
      const inches = BaseMath.convertMMToInches(mmValue);
      const feet = Math.floor(inches / 12);
      const remainingInches = BaseMath.round(inches % 12, 1);

      if (feet > 0) {
        return `${feet}' ${remainingInches}"`;
      }
      return `${remainingInches}"`;
    }

    // Metric
    if (mmValue >= 1000) {
      return `${BaseMath.round(mmValue / 1000, 2)} m`;
    }
    return `${BaseMath.round(mmValue, 1)} mm`;
  }
}

