/**
 * Selection Operations Service
 *
 * High-level selection operations: selectAllConnected, selectLinearRun,
 * selectSimilar, selectPath, selectToFitConstraints. Boundary detection
 * and chain validation.
 */

import { Injectable, inject } from '@angular/core';
import { DomainType } from '../../models/assembly.model';
import { BoundaryType, ChainValidationResult, SuspiciousJoint } from '../../models/connected-selection-config.model';
import {
  GrowSelectionResult,
  BoundaryDetectionResult,
  ConstrainedSelectionResult,
  ShippingConstraints,
  DEFAULT_SHIPPING_CONSTRAINTS,
} from './connected-selection-types';
import { ConnectivityIndexService } from './connectivity-index.service';
import { ConnectedElementResolverService } from './connected-element-resolver.service';
import { BoundingBoxService } from './bounding-box.service';
import { ConnectedSelectionConfigService } from './connected-selection-config.service';
import { ViewerIntegrationService } from './viewer-integration.service';

@Injectable({ providedIn: 'root' })
export class SelectionOperationsService {
  private index = inject(ConnectivityIndexService);
  private resolver = inject(ConnectedElementResolverService);
  private bbox = inject(BoundingBoxService);
  private config = inject(ConnectedSelectionConfigService);
  private viewerIntegration = inject(ViewerIntegrationService);

  async selectAllConnected(
    currentSelection: string[],
    onChainUpdate: (chain: string[]) => void
  ): Promise<GrowSelectionResult> {
    if (currentSelection.length === 0) {
      return { success: false, addedElements: [], totalSelected: 0, message: 'No elements selected' };
    }

    const maxElements = this.config.config().behavior.maxElementsSelectAll;
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'No viewer available',
      };
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
    if (!model) {
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'No model available',
      };
    }

    const modelId = model.modelId || model.id;
    if (!this.index.indexBuilt || this.index.indexModelId !== modelId) {
      await this.index.buildIndex(model, modelId);
    }

    const firstParsed = this.index.parseElementId(currentSelection[0]);
    const referenceSystemTemplate = firstParsed ? this.index.systemTemplateCache.get(firstParsed.entityId) : undefined;
    const referenceDomain = firstParsed ? this.index.domainCache.get(firstParsed.entityId) : undefined;

    const visited = new Set<string>(currentSelection);
    const visitedEntityIds = new Set<number>();
    for (const id of currentSelection) {
      const parsed = this.index.parseElementId(id);
      if (parsed) visitedEntityIds.add(parsed.entityId);
    }

    const queue = [...currentSelection];
    const allAddedElements: string[] = [];
    let boundaryReached: BoundaryType = 'none';

    while (queue.length > 0 && visited.size < maxElements) {
      const currentId = queue.shift()!;
      const currentParsed = this.index.parseElementId(currentId);
      if (!currentParsed) continue;

      const adjacentEntityIds = await this.resolver.getAllAdjacentEntityIds(currentParsed.entityId, visitedEntityIds);

      for (const candidateEntityId of adjacentEntityIds) {
        const candidateId = `${modelId}-${candidateEntityId}`;
        if (!visited.has(candidateId) && visited.size < maxElements) {
          const boundaryCheck = this.isSelectAllBoundary(candidateEntityId, referenceSystemTemplate, referenceDomain);
          if (boundaryCheck.isBoundary) {
            boundaryReached = boundaryCheck.type;
            continue;
          }
          visited.add(candidateId);
          visitedEntityIds.add(candidateEntityId);
          queue.push(candidateId);
          allAddedElements.push(candidateId);
        }
      }
    }

    const allElements = Array.from(visited);
    onChainUpdate(allElements);

    let message: string;
    if (visited.size >= maxElements) message = `Selected ${allElements.length} elements (max limit reached)`;
    else if (boundaryReached !== 'none')
      message = `Selected ${allElements.length} elements (stopped at ${boundaryReached})`;
    else message = `Selected ${allElements.length} elements (all connected)`;

    return {
      success: allAddedElements.length > 0 || currentSelection.length > 0,
      addedElements: allAddedElements,
      totalSelected: allElements.length,
      message,
      boundaryReached: boundaryReached !== 'none' ? boundaryReached : undefined,
    };
  }

  async selectLinearRun(
    startElementId: string,
    direction: 'forward' | 'backward' | 'auto',
    maxElements: number,
    stopAtBranches: boolean,
    selectionChain: string[],
    onChainUpdate: (chain: string[]) => void
  ): Promise<GrowSelectionResult> {
    const parsed = this.index.parseElementId(startElementId);
    if (!parsed) return { success: false, addedElements: [], totalSelected: 0, message: 'Invalid element ID' };

    const { modelId } = parsed;
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return { success: false, addedElements: [], totalSelected: 0, message: 'No viewer available' };

    const models = viewer.getModels?.() || [];
    const model = models.find(
      (m: any) =>
        (m.modelId || m.id) === modelId || (!(m.modelId || m.id)?.includes('markup') && !this.index.indexBuilt)
    );
    if (model && (!this.index.indexBuilt || this.index.indexModelId !== modelId)) {
      await this.index.buildIndex(model, modelId);
    }

    let actualDirection: 'forward' | 'backward' = direction === 'auto' ? 'forward' : direction;
    if (direction === 'auto') {
      const forwardResult = await this.resolver.getNextConnectedElements([startElementId], 'forward', selectionChain);
      const backwardResult = await this.resolver.getNextConnectedElements([startElementId], 'backward', selectionChain);
      if (forwardResult.elements.length > 0 && backwardResult.elements.length === 0) actualDirection = 'forward';
      else if (backwardResult.elements.length > 0 && forwardResult.elements.length === 0) actualDirection = 'backward';
    }

    const selectedElements: string[] = [startElementId];
    const allAddedElements: string[] = [];
    let stoppedReason = 'end of run';
    let boundaryReached: BoundaryType = 'none';

    while (selectedElements.length < maxElements) {
      const frontierElement =
        actualDirection === 'forward' ? selectedElements[selectedElements.length - 1] : selectedElements[0];
      const frontierParsed = this.index.parseElementId(frontierElement);
      if (!frontierParsed) break;

      if (stopAtBranches && this.isBranchElement(frontierParsed.entityId)) {
        if (selectedElements.length > 1) {
          stoppedReason = 'branch point (Tee)';
          break;
        }
      }

      const result = await this.resolver.getNextConnectedElements([frontierElement], actualDirection, selectionChain);
      if (result.elements.length === 0) {
        stoppedReason = 'end of run';
        break;
      }

      const nextElement = result.elements[0];
      const nextParsed = this.index.parseElementId(nextElement);
      if (!nextParsed) break;

      const boundaryCheck = this.isBoundaryElement(nextParsed.entityId, frontierParsed.entityId);
      if (boundaryCheck.isBoundary) {
        stoppedReason = boundaryCheck.reason || boundaryCheck.type;
        boundaryReached = boundaryCheck.type;
        break;
      }

      if (stopAtBranches && this.isBranchElement(nextParsed.entityId)) {
        if (actualDirection === 'forward') selectedElements.push(nextElement);
        else selectedElements.unshift(nextElement);
        allAddedElements.push(nextElement);
        stoppedReason = 'branch point (Tee)';
        break;
      }

      if (actualDirection === 'forward') selectedElements.push(nextElement);
      else selectedElements.unshift(nextElement);
      allAddedElements.push(nextElement);
    }

    onChainUpdate(selectedElements);
    const message =
      selectedElements.length >= maxElements
        ? `Selected ${selectedElements.length} elements (max limit)`
        : `Selected ${selectedElements.length} elements (${stoppedReason})`;

    return {
      success: selectedElements.length > 0,
      addedElements: allAddedElements,
      totalSelected: selectedElements.length,
      message,
      boundaryReached: boundaryReached !== 'none' ? boundaryReached : undefined,
    };
  }

  async selectSimilar(
    referenceElementId: string,
    criteria: string[],
    scope: 'model' | 'connected',
    onChainUpdate: (chain: string[]) => void
  ): Promise<GrowSelectionResult> {
    const parsed = this.index.parseElementId(referenceElementId);
    if (!parsed) return { success: false, addedElements: [], totalSelected: 0, message: 'Invalid element ID' };

    const { modelId, entityId: refEntityId } = parsed;
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return { success: false, addedElements: [], totalSelected: 0, message: 'No viewer available' };

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => (m.modelId || m.id) === modelId);
    if (model && (!this.index.indexBuilt || this.index.indexModelId !== modelId)) {
      await this.index.buildIndex(model, modelId);
    }

    const refCategory = this.index.categoryCache.get(refEntityId);
    const refSize = this.index.sizeCache.get(refEntityId);
    const refSystemTemplate = this.index.systemTemplateCache.get(refEntityId);
    const refServiceType = this.index.serviceTypeCache.get(refEntityId);
    const refDomain = this.index.domainCache.get(refEntityId);

    let searchEntities: Set<number>;
    if (scope === 'connected') {
      const connectedResult = await this.selectAllConnected([referenceElementId], () => {});
      searchEntities = new Set<number>();
      for (const elementId of connectedResult.addedElements) {
        const p = this.index.parseElementId(elementId);
        if (p) searchEntities.add(p.entityId);
      }
      searchEntities.add(refEntityId);
    } else {
      searchEntities = this.index.validEntityIds;
    }

    const matches: string[] = [];
    const maxElements = this.config.config().behavior.maxElementsSelectAll;
    const sizeTolerance = 5;

    for (const candidateId of searchEntities) {
      if (matches.length >= maxElements) break;
      let isMatch = true;

      for (const criterion of criteria) {
        switch (criterion) {
          case 'category':
            const candCategory = this.index.categoryCache.get(candidateId);
            if (refCategory && candCategory && candCategory !== refCategory) {
              if (!this.resolver.categoriesAreCompatible(refCategory, candCategory)) isMatch = false;
            } else if (refCategory && !candCategory) isMatch = false;
            break;
          case 'size':
            const candSize = this.index.sizeCache.get(candidateId);
            if (refSize !== undefined && candSize !== undefined) {
              if (Math.abs(refSize - candSize) > sizeTolerance) isMatch = false;
            } else if (refSize !== undefined && candSize === undefined) isMatch = false;
            break;
          case 'systemType':
            const candSystemTemplate = this.index.systemTemplateCache.get(candidateId);
            if (refSystemTemplate && candSystemTemplate !== refSystemTemplate) isMatch = false;
            break;
          case 'serviceType':
            const candServiceType = this.index.serviceTypeCache.get(candidateId);
            if (refServiceType && candServiceType !== refServiceType) isMatch = false;
            break;
          case 'domain':
            const candDomain = this.index.domainCache.get(candidateId);
            if (refDomain && refDomain !== DomainType.None && candDomain !== refDomain) isMatch = false;
            break;
        }
        if (!isMatch) break;
      }

      if (isMatch) matches.push(`${modelId}-${candidateId}`);
    }

    onChainUpdate(matches);
    const message =
      matches.length > 1
        ? `Found ${matches.length} similar elements`
        : matches.length === 1
          ? 'Only 1 matching element (the selected one)'
          : 'No similar elements found';

    return {
      success: matches.length > 0,
      addedElements: matches.filter((id) => id !== referenceElementId),
      totalSelected: matches.length,
      message,
    };
  }

  async selectPath(
    startElementId: string,
    endElementId: string,
    onChainUpdate: (chain: string[]) => void
  ): Promise<GrowSelectionResult> {
    const startParsed = this.index.parseElementId(startElementId);
    const endParsed = this.index.parseElementId(endElementId);
    if (!startParsed || !endParsed)
      return { success: false, addedElements: [], totalSelected: 0, message: 'Invalid element IDs' };
    if (startParsed.modelId !== endParsed.modelId)
      return { success: false, addedElements: [], totalSelected: 0, message: 'Elements are in different models' };

    const modelId = startParsed.modelId;
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return { success: false, addedElements: [], totalSelected: 0, message: 'No viewer available' };

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => (m.modelId || m.id) === modelId);
    if (model && (!this.index.indexBuilt || this.index.indexModelId !== modelId)) {
      await this.index.buildIndex(model, modelId);
    }

    const path = this.findPathBFS(startParsed.entityId, endParsed.entityId, modelId);
    if (!path || path.length === 0)
      return { success: false, addedElements: [], totalSelected: 0, message: 'No path found between elements' };

    const pathElementIds = path.map((entityId) => `${modelId}-${entityId}`);
    onChainUpdate(pathElementIds);

    return {
      success: true,
      addedElements: pathElementIds.slice(1),
      totalSelected: pathElementIds.length,
      message: `Path: ${pathElementIds.length} elements`,
    };
  }

  async selectToFitConstraints(
    currentSelection: string[],
    selectionChain: string[],
    onChainUpdate: (chain: string[]) => void,
    constraints: ShippingConstraints = DEFAULT_SHIPPING_CONSTRAINTS
  ): Promise<ConstrainedSelectionResult> {
    if (currentSelection.length === 0) {
      return {
        success: false,
        addedElements: [],
        totalSelected: 0,
        message: 'No elements selected',
        maxSizeReached: false,
      };
    }

    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) {
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'No viewer available',
        maxSizeReached: false,
      };
    }

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
    if (model) {
      const modelId = model.modelId || model.id;
      if (!this.index.indexBuilt || this.index.indexModelId !== modelId) await this.index.buildIndex(model, modelId);
    }

    const initialBBox = this.bbox.calculateCombinedBoundingBox(
      currentSelection,
      (id) => this.index.parseElementId(id),
      this.index.boundingBoxCache
    );
    if (initialBBox && !this.bbox.fitsInConstraints(initialBBox, constraints)) {
      const dims = this.bbox.getBoundingBoxDimensions(initialBBox);
      return {
        success: false,
        addedElements: [],
        totalSelected: currentSelection.length,
        message: 'Selection already exceeds shipping size',
        dimensions: dims,
        maxSizeReached: true,
      };
    }

    const allAddedElements: string[] = [];
    let currentChain = [...selectionChain];
    let maxSizeReached = false;
    let iterations = 0;
    const maxIterations = 100;
    let forwardExhausted = false;
    let backwardExhausted = false;

    while (iterations < maxIterations) {
      iterations++;
      if (forwardExhausted && backwardExhausted) break;

      const direction: 'forward' | 'backward' = forwardExhausted
        ? 'backward'
        : backwardExhausted
          ? 'forward'
          : iterations % 2 === 1
            ? 'forward'
            : 'backward';
      const result = await this.resolver.getNextConnectedElements(currentChain, direction, currentChain);

      if (result.elements.length === 0) {
        if (direction === 'forward') forwardExhausted = true;
        else backwardExhausted = true;
        continue;
      }

      const candidateChain =
        direction === 'forward' ? [...currentChain, ...result.elements] : [...result.elements, ...currentChain];
      const candidateBBox = this.bbox.calculateCombinedBoundingBox(
        candidateChain,
        (id) => this.index.parseElementId(id),
        this.index.boundingBoxCache
      );

      if (candidateBBox && !this.bbox.fitsInConstraints(candidateBBox, constraints)) {
        if (direction === 'forward') forwardExhausted = true;
        else backwardExhausted = true;
        maxSizeReached = true;
        continue;
      }

      currentChain = candidateChain;
      allAddedElements.push(...result.elements);
    }

    onChainUpdate(currentChain);
    const finalBBox = this.bbox.calculateCombinedBoundingBox(
      currentChain,
      (id) => this.index.parseElementId(id),
      this.index.boundingBoxCache
    );
    const finalDims = finalBBox ? this.bbox.getBoundingBoxDimensions(finalBBox) : undefined;

    const message = maxSizeReached
      ? `Selected ${currentChain.length} elements - max trailer size reached`
      : `Selected ${currentChain.length} elements (all connected)`;

    return {
      success: allAddedElements.length > 0 || currentSelection.length > 0,
      addedElements: allAddedElements,
      totalSelected: currentChain.length,
      message,
      dimensions: finalDims,
      maxSizeReached,
    };
  }

  findPathBFS(startEntityId: number, endEntityId: number, modelId: string): number[] | null {
    if (startEntityId === endEntityId) return [startEntityId];

    const maxIterations = this.config.config().behavior.maxElementsSelectAll;
    const visited = new Set<number>();
    const queue: Array<{ entityId: number; path: number[] }> = [];
    queue.push({ entityId: startEntityId, path: [startEntityId] });
    visited.add(startEntityId);

    let iterations = 0;

    while (queue.length > 0 && iterations < maxIterations) {
      iterations++;
      const current = queue.shift()!;

      const connections = this.index.connectionGraph.get(current.entityId) || [];
      const parsedConnections = this.index.parsedConnectionsCache.get(current.entityId) || [];
      const allConnectedUniqueIds = new Set<string>(connections);
      for (const pc of parsedConnections) {
        if (pc.connectedId) allConnectedUniqueIds.add(pc.connectedId);
      }

      for (const connUniqueId of allConnectedUniqueIds) {
        const connEntityId = this.index.uniqueIdToEntityId.get(connUniqueId);
        if (connEntityId === undefined || visited.has(connEntityId)) continue;

        const newPath = [...current.path, connEntityId];
        if (connEntityId === endEntityId) return newPath;

        visited.add(connEntityId);
        queue.push({ entityId: connEntityId, path: newPath });
      }

      if (queue.length === 0 && !visited.has(endEntityId)) {
        const sourceBBox = this.index.boundingBoxCache.get(current.entityId);
        if (sourceBBox) {
          const tolerance = this.config.config().tolerances.tier3BoundingBox;
          for (const candidateId of this.index.validEntityIds) {
            if (visited.has(candidateId)) continue;
            const candidateBBox = this.index.boundingBoxCache.get(candidateId);
            if (!candidateBBox) continue;
            const adjacency = this.bbox.checkBoundingBoxAdjacency(sourceBBox, candidateBBox, tolerance);
            if (adjacency.isAdjacent) {
              const newPath = [...current.path, candidateId];
              if (candidateId === endEntityId) return newPath;
              visited.add(candidateId);
              queue.push({ entityId: candidateId, path: newPath });
            }
          }
        }
      }
    }

    return null;
  }

  async calculatePathToElement(
    currentSelection: string[],
    targetElementId: string,
    selectionChain: string[]
  ): Promise<string[]> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return [];

    const targetParsed = this.index.parseElementId(targetElementId);
    if (!targetParsed) return [];

    const selectionSet = new Set(currentSelection);
    const visited = new Set(currentSelection);
    const queue: { elementId: string; path: string[] }[] = [];

    for (const elementId of currentSelection) queue.push({ elementId, path: [] });

    const maxIterations = 50;
    let iterations = 0;

    while (queue.length > 0 && iterations < maxIterations) {
      iterations++;
      const { elementId, path } = queue.shift()!;
      const parsed = this.index.parseElementId(elementId);
      if (!parsed) continue;

      const forwardResult = await this.resolver.getNextConnectedElements([elementId], 'forward', selectionChain);
      const backwardResult = await this.resolver.getNextConnectedElements([elementId], 'backward', selectionChain);
      const candidates = [...forwardResult.elements, ...backwardResult.elements];

      for (const candidateId of candidates) {
        if (visited.has(candidateId)) continue;
        visited.add(candidateId);
        const newPath = [...path, candidateId];
        if (candidateId === targetElementId) return newPath;
        queue.push({ elementId: candidateId, path: newPath });
      }
    }

    return [];
  }

  isSelectAllBoundary(
    entityId: number,
    referenceSystemTemplate?: string,
    referenceDomain?: DomainType
  ): BoundaryDetectionResult {
    const category = this.index.categoryCache.get(entityId);
    const typeName = this.index.typeNameCache.get(entityId);
    const familyName = this.index.familyNameCache.get(entityId);
    const domain = this.index.domainCache.get(entityId);
    const systemTemplate = this.index.systemTemplateCache.get(entityId);

    if (this.isEquipmentElement(category, typeName, familyName)) {
      return { isBoundary: true, type: 'equipment', reason: `Equipment: ${typeName || familyName || category}` };
    }
    if (referenceSystemTemplate && systemTemplate && referenceSystemTemplate !== systemTemplate) {
      return {
        isBoundary: true,
        type: 'systemChange',
        reason: `System change: ${referenceSystemTemplate} → ${systemTemplate}`,
      };
    }
    if (
      referenceDomain &&
      domain &&
      referenceDomain !== domain &&
      referenceDomain !== DomainType.None &&
      domain !== DomainType.None
    ) {
      return { isBoundary: true, type: 'domainChange', reason: `Domain change: ${referenceDomain} → ${domain}` };
    }

    return { isBoundary: false, type: 'none' };
  }

  isBoundaryElement(entityId: number, sourceEntityId?: number): BoundaryDetectionResult {
    const boundaries = this.config.config().boundaries;
    const category = this.index.categoryCache.get(entityId);
    const typeName = this.index.typeNameCache.get(entityId);
    const familyName = this.index.familyNameCache.get(entityId);
    const domain = this.index.domainCache.get(entityId);
    const systemTemplate = this.index.systemTemplateCache.get(entityId);

    if (boundaries.stopAtEquipment && this.isEquipmentElement(category, typeName, familyName)) {
      return { isBoundary: true, type: 'equipment', reason: `Equipment: ${typeName || familyName || category}` };
    }
    if (boundaries.stopAtIsolation && this.isIsolationElement(category, typeName, familyName)) {
      return { isBoundary: true, type: 'isolation', reason: `Isolation: ${typeName || familyName || category}` };
    }
    if (boundaries.stopAtSizeChange && sourceEntityId !== undefined) {
      const sourceSize = this.index.sizeCache.get(sourceEntityId);
      const candidateSize = this.index.sizeCache.get(entityId);
      if (sourceSize && candidateSize) {
        const sizeDiff = Math.abs(sourceSize - candidateSize);
        const threshold = Math.min(sourceSize, candidateSize) * 0.3 * boundaries.sizeChangeThreshold;
        if (sizeDiff > threshold)
          return { isBoundary: true, type: 'sizeChange', reason: `Size change: ${sourceSize} → ${candidateSize}` };
      }
    }
    if (boundaries.stopAtSystemChange && sourceEntityId !== undefined) {
      const sourceSystemTemplate = this.index.systemTemplateCache.get(sourceEntityId);
      if (sourceSystemTemplate && systemTemplate && sourceSystemTemplate !== systemTemplate) {
        return { isBoundary: true, type: 'systemChange', reason: 'System change' };
      }
    }
    if (boundaries.stopAtDomainChange && sourceEntityId !== undefined) {
      const sourceDomain = this.index.domainCache.get(sourceEntityId);
      if (
        sourceDomain &&
        domain &&
        sourceDomain !== domain &&
        sourceDomain !== DomainType.None &&
        domain !== DomainType.None
      ) {
        return { isBoundary: true, type: 'domainChange', reason: `Domain change: ${sourceDomain} → ${domain}` };
      }
    }

    return { isBoundary: false, type: 'none' };
  }

  isEquipmentElement(category?: string, typeName?: string, familyName?: string): boolean {
    const searchTerms = [
      'equipment',
      'pump',
      'ahu',
      'air handler',
      'panel',
      'tank',
      'vessel',
      'boiler',
      'chiller',
      'fan',
      'coil',
      'heat exchanger',
      'vav',
      'fcu',
    ];
    const text = `${category || ''} ${typeName || ''} ${familyName || ''}`.toLowerCase();
    return searchTerms.some((term) => text.includes(term));
  }

  isIsolationElement(category?: string, typeName?: string, familyName?: string): boolean {
    const searchTerms = [
      'valve',
      'damper',
      'disconnect',
      'shutoff',
      'isolation',
      'gate valve',
      'ball valve',
      'check valve',
      'butterfly valve',
      'control valve',
    ];
    const text = `${category || ''} ${typeName || ''} ${familyName || ''}`.toLowerCase();
    return searchTerms.some((term) => text.includes(term));
  }

  isBranchElement(entityId: number): boolean {
    const connections = this.index.connectionGraph.get(entityId) || [];
    const parsedConnections = this.index.parsedConnectionsCache.get(entityId) || [];
    const connectionCount = Math.max(connections.length, parsedConnections.length);
    if (connectionCount >= 3) return true;

    const category = this.index.categoryCache.get(entityId);
    const typeName = this.index.typeNameCache.get(entityId);
    const searchTerms = ['tee', 'cross', 'wye', 'y-junction', 'branch', 'takeoff'];
    const text = `${category || ''} ${typeName || ''}`.toLowerCase();
    return searchTerms.some((term) => text.includes(term));
  }

  validateSelectionChain(selectionChain: string[]): ChainValidationResult {
    const validationConfig = this.config.config().validation;
    if (!validationConfig.enablePostValidation) {
      return { overallConfidence: 100, suspiciousJoints: [], recommendations: [], isValid: true };
    }
    if (selectionChain.length < 2) {
      return { overallConfidence: 100, suspiciousJoints: [], recommendations: [], isValid: true };
    }

    const suspiciousJoints: SuspiciousJoint[] = [];
    let totalPenalty = 0;
    const recommendations: string[] = [];
    const firstParsed = this.index.parseElementId(selectionChain[0]);
    const modelId = firstParsed?.modelId || '';

    for (let i = 0; i < selectionChain.length - 1; i++) {
      const elem1Parsed = this.index.parseElementId(selectionChain[i]);
      const elem2Parsed = this.index.parseElementId(selectionChain[i + 1]);
      if (!elem1Parsed || !elem2Parsed) continue;

      const validation = this.validateConnection(elem1Parsed.entityId, elem2Parsed.entityId, modelId);
      if (validation.issues.length > 0) {
        suspiciousJoints.push({
          element1Id: selectionChain[i],
          element2Id: selectionChain[i + 1],
          jointIndex: i,
          issues: validation.issues,
          confidencePenalty: validation.confidencePenalty,
        });
        totalPenalty += validation.confidencePenalty;
      }
    }

    const systems = new Set<string>();
    for (const elemId of selectionChain) {
      const parsed = this.index.parseElementId(elemId);
      if (parsed) {
        const system = this.index.systemTemplateCache.get(parsed.entityId);
        if (system) systems.add(system);
      }
    }
    if (systems.size > 1 && validationConfig.warnOnSystemChange) {
      recommendations.push(`Chain spans ${systems.size} different system templates - verify selection`);
      totalPenalty += 5 * (systems.size - 1);
    }

    const gapIssues = suspiciousJoints.filter((j) => j.issues.some((i) => i.includes('gap')));
    if (gapIssues.length > 0)
      recommendations.push(`${gapIssues.length} joints have large gaps - elements may not be connected`);
    const angleIssues = suspiciousJoints.filter((j) => j.issues.some((i) => i.includes('angle')));
    if (angleIssues.length > 0)
      recommendations.push(`${angleIssues.length} joints have unusual angles - fittings may be missing`);
    const sizeIssues = suspiciousJoints.filter((j) => j.issues.some((i) => i.includes('Size')));
    if (sizeIssues.length > 0)
      recommendations.push(`${sizeIssues.length} joints have size changes without transitions`);

    const overallConfidence = Math.max(0, 100 - totalPenalty);

    return {
      overallConfidence,
      suspiciousJoints,
      recommendations,
      isValid: overallConfidence >= 50,
    };
  }

  validateConnection(
    element1Id: number,
    element2Id: number,
    modelId: string
  ): { isValid: boolean; confidencePenalty: number; issues: string[] } {
    const issues: string[] = [];
    let confidencePenalty = 0;
    const validationConfig = this.config.config().validation;

    const bbox1 = this.index.boundingBoxCache.get(element1Id);
    const bbox2 = this.index.boundingBoxCache.get(element2Id);
    if (!bbox1 || !bbox2) return { isValid: true, confidencePenalty: 5, issues: ['missing-bbox'] };

    const adjacency = this.bbox.checkBoundingBoxAdjacency(bbox1, bbox2, validationConfig.gapWarningThreshold * 2);
    if (adjacency.minDistance > validationConfig.gapWarningThreshold) {
      issues.push(`Large gap: ${adjacency.minDistance.toFixed(0)}mm`);
      confidencePenalty += 15;
    }

    const shape1 = this.bbox.classifyElementShape(bbox1, this.config.config().geometry);
    const shape2 = this.bbox.classifyElementShape(bbox2, this.config.config().geometry);
    if (shape1.shape === 'linear' && shape2.shape === 'linear' && shape1.dominantAxis && shape2.dominantAxis) {
      const axis1 = this.bbox.getAxisVector(shape1.dominantAxis);
      const axis2 = this.bbox.getAxisVector(shape2.dominantAxis);
      const dotProduct = Math.abs(axis1.x * axis2.x + axis1.y * axis2.y + axis1.z * axis2.z);
      if (dotProduct > 0.05 && dotProduct < 0.95) {
        const angle = Math.acos(dotProduct) * (180 / Math.PI);
        if (angle > validationConfig.angleWarningThreshold && angle < 90 - validationConfig.angleWarningThreshold) {
          issues.push(`Unusual angle: ${angle.toFixed(0)}°`);
          confidencePenalty += 20;
        }
      }
    }

    if (validationConfig.warnOnSizeDiscontinuity) {
      const size1 = this.index.sizeCache.get(element1Id);
      const size2 = this.index.sizeCache.get(element2Id);
      if (size1 !== undefined && size2 !== undefined) {
        const sizeDiff = Math.abs(size1 - size2);
        const maxSize = Math.max(size1, size2);
        const percentDiff = (sizeDiff / maxSize) * 100;
        if (percentDiff > 30) {
          const isFitting1 = this.index.fittingCache.get(element1Id) ?? false;
          const isFitting2 = this.index.fittingCache.get(element2Id) ?? false;
          if (!isFitting1 && !isFitting2) {
            issues.push(`Size change without fitting: ${sizeDiff.toFixed(0)}mm`);
            confidencePenalty += 25;
          }
        }
      }
    }

    if (validationConfig.warnOnSystemChange) {
      const system1 = this.index.systemTemplateCache.get(element1Id);
      const system2 = this.index.systemTemplateCache.get(element2Id);
      if (system1 && system2 && system1 !== system2) {
        issues.push('System template mismatch');
        confidencePenalty += 10;
      }
    }

    return {
      isValid: confidencePenalty < 50,
      confidencePenalty,
      issues,
    };
  }
}
