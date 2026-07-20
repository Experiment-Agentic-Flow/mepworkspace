/**
 * Connected Element Resolver Service
 *
 * Tier-based element lookup for connected selection.
 * Implements the core connectivity detection logic across tiers 0-4.
 */

import { Injectable, inject, isDevMode } from '@angular/core';
import { DomainType } from '../../models/assembly.model';
import { ConnectivityIndexService, type ParsedConnection } from './connectivity-index.service';
import { BoundingBoxService } from './bounding-box.service';
import { ConnectedSelectionConfigService } from './connected-selection-config.service';
import { ViewerIntegrationService } from './viewer-integration.service';

@Injectable({ providedIn: 'root' })
export class ConnectedElementResolverService {
  private index = inject(ConnectivityIndexService);
  private bbox = inject(BoundingBoxService);
  private config = inject(ConnectedSelectionConfigService);
  private viewerIntegration = inject(ViewerIntegrationService);

  /**
   * Get the next connected element(s) in a specific direction.
   * Main dispatcher that tries tiers 0, 1, 2, 4, 3 in order.
   */
  async getNextConnectedElements(
    selectedIds: string[],
    direction: 'forward' | 'backward',
    selectionChain: string[]
  ): Promise<{ elements: string[]; tier?: number }> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return { elements: [] };

    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
    if (!model?.getProperties) return { elements: [] };

    const selectedEntityIds = new Set<number>();
    const orderedEntityIds: number[] = [];
    let modelId = '';

    for (const elementId of selectedIds) {
      const parsed = this.index.parseElementId(elementId);
      if (parsed) {
        if (!selectedEntityIds.has(parsed.entityId)) {
          selectedEntityIds.add(parsed.entityId);
          orderedEntityIds.push(parsed.entityId);
        }
        modelId = parsed.modelId;
      }
    }

    if (!modelId || orderedEntityIds.length === 0) return { elements: [] };

    if (!this.index.indexBuilt || this.index.indexModelId !== modelId) {
      await this.index.buildIndex(model, modelId);
    }

    const selectedUniqueIds = new Set<string>();
    for (const entityId of selectedEntityIds) {
      const uniqueId = this.index.entityIdToUniqueId.get(entityId);
      if (uniqueId) selectedUniqueIds.add(uniqueId);
    }

    const priorityOrder = direction === 'forward' ? [...orderedEntityIds].reverse() : orderedEntityIds;
    const tierConfig = this.config.config().tiers;

    // Dev-mode diagnostic: log the index state once per grow call.
    if (isDevMode()) {
      const graphSize = this.index.connectionGraph.size;
      const uniqueIdMapSize = this.index.uniqueIdToEntityId.size;
      const sampleEntityId = priorityOrder[0];
      const sampleGraph = sampleEntityId !== undefined ? this.index.connectionGraph.get(sampleEntityId) : undefined;
      const sampleUniqueId =
        sampleEntityId !== undefined ? this.index.entityIdToUniqueId.get(sampleEntityId) : undefined;
      // eslint-disable-next-line no-console -- intentional dev diagnostic
      console.debug(
        `[grow] dir=${direction} priorityOrder=[${priorityOrder.slice(0, 3).join(',')}...] ` +
          `indexBuilt=${this.index.indexBuilt} graphSize=${graphSize} uniqueIdMapSize=${uniqueIdMapSize} ` +
          `sampleEntity=${sampleEntityId} sampleGraph=${JSON.stringify(sampleGraph)} sampleUniqueId=${sampleUniqueId}`
      );
    }

    // TIER 1, 1.5 & 2 — connection-graph and proximity (most accurate; must run before tier 0).
    // Tracks whether any priority entity has known connection data so we can detect dead ends.
    let anyEntityHasConnectionData = false;

    for (const entityId of priorityOrder) {
      const allConnections = this.index.connectionGraph.get(entityId) || [];
      const unselectedConnections = allConnections.filter((id) => !selectedUniqueIds.has(id));

      if (allConnections.length > 0) anyEntityHasConnectionData = true;

      if (tierConfig.enableTier1) {
        if (unselectedConnections.length > 0) {
          // Fast path: use the pre-built uniqueIdToEntityId map.
          const targetEntityId = this.index.uniqueIdToEntityId.get(unselectedConnections[0]);
          if (targetEntityId !== undefined) return { elements: [`${modelId}-${targetEntityId}`], tier: 1 };

          // Fallback path: the connection graph has IDs but the uniqueId→entityId map returned
          // undefined. This happens when the Element Unique ID format in the indexed element
          // differs from the format used in the connection property (e.g. braces vs. no braces,
          // or a suffix mismatch). Try all unselected IDs before giving up.
          for (const connId of unselectedConnections) {
            const eid = this.index.uniqueIdToEntityId.get(connId);
            if (eid !== undefined && !selectedEntityIds.has(eid)) {
              return { elements: [`${modelId}-${eid}`], tier: 1 };
            }
          }

          // If still unresolved, perform on-demand property read so the result is correct
          // even if the pre-indexed unique IDs are in a different format.
          const onDemandResult = await this.findConnectedByOnDemandRead(
            entityId,
            selectedEntityIds,
            selectedUniqueIds,
            modelId,
            model
          );
          if (onDemandResult) {
            anyEntityHasConnectionData = true;
            return { elements: [onDemandResult], tier: 1 };
          }
        } else if (allConnections.length === 0) {
          // Tier 1.5: connection graph was not populated for this entity (e.g. models loaded via
          // the iframe spool-index path, or models whose connection properties weren't indexed).
          // Read from the property cache (populated by buildIndex) or fall back to a live
          // model.getProperties() call, then resolve via the O(1) uniqueIdToEntityId map.
          const onDemandResult = await this.findConnectedByOnDemandRead(
            entityId,
            selectedEntityIds,
            selectedUniqueIds,
            modelId,
            model
          );
          if (onDemandResult) {
            anyEntityHasConnectionData = true;
            return { elements: [onDemandResult], tier: 1 };
          }
        }
      }

      if (tierConfig.enableTier2) {
        const cachedConnections = this.index.parsedConnectionsCache.get(entityId);
        if (cachedConnections?.length > 0) {
          anyEntityHasConnectionData = true;
          const proximityResult = await this.findConnectedByProximityFromCache(
            entityId,
            cachedConnections,
            this.index.domainCache.get(entityId) || DomainType.None,
            selectedEntityIds,
            modelId
          );
          if (proximityResult) return { elements: [proximityResult], tier: 2 };
        }
      }
    }

    // Dead-end detection: if any priority entity had connection data (graph or proximity cache)
    // but all its connections are already selected, this is the end of the run.
    // Do NOT fall through to geometric tiers (system name, system template, bbox) which would
    // pick physically unrelated elements from the same system or nearby space.
    if (anyEntityHasConnectionData) {
      if (isDevMode())
        // eslint-disable-next-line no-console -- intentional dev diagnostic
        console.debug('[grow] connection graph exhausted — end of run');
      return { elements: [] };
    }

    // TIER 0: System Name (pipes only).
    // Only reached when the index has NO connection data for any priority entity.
    // This handles older/simpler models that lack connection properties.
    for (const entityId of priorityOrder) {
      const result = await this.findConnectedBySystemName(entityId, selectedEntityIds, modelId, direction);
      if (result) {
        if (isDevMode())
          // eslint-disable-next-line no-console -- intentional dev diagnostic
          console.debug(`[grow] tier 0 hit for entity ${entityId} → ${result}`);
        return { elements: [result], tier: 0 };
      }
    }

    // TIER 4
    if (tierConfig.enableTier4) {
      for (const entityId of priorityOrder) {
        const result = await this.findAdjacentBySystemTemplate(
          entityId,
          selectedEntityIds,
          modelId,
          direction,
          selectionChain
        );
        if (result) return { elements: [result], tier: 4 };
      }
    }

    // TIER 3
    if (tierConfig.enableTier3) {
      for (const entityId of priorityOrder) {
        const result = await this.findAdjacentByBoundingBox(
          entityId,
          selectedEntityIds,
          modelId,
          direction,
          selectionChain
        );
        if (result) return { elements: [result], tier: 3 };
      }
    }

    return { elements: [] };
  }

  /**
   * Tier 1.5 — On-demand connection lookup via property cache or live model read.
   *
   * Fires only when the pre-built connectionGraph has no entries for an entity.
   * Checks the in-memory propertyCache first (fast, no API call) then falls back
   * to model.getProperties() so models loaded via the iframe spool-index path
   * (which skip _buildConnectivityIndex) are also handled correctly.
   */
  private async findConnectedByOnDemandRead(
    sourceEntityId: number,
    selectedEntityIds: Set<number>,
    selectedUniqueIds: Set<string>,
    modelId: string,
    model: { getProperties: (id: number) => Promise<any[] | null> }
  ): Promise<string | null> {
    // Prefer the property cache populated by _buildConnectivityIndex (no async cost).
    let props: any[] | null = this.index.propertyCache.get(`${modelId}-${sourceEntityId}`) ?? null;

    if (!props) {
      try {
        const result = await model.getProperties(sourceEntityId);
        if (result && Array.isArray(result)) props = result;
      } catch {
        /* ignore — model may not support this API */
      }
    }

    if (!props) return null;

    const connIds = this.index.extractConnectionIds(props);
    const unselected = connIds.filter((id) => !selectedUniqueIds.has(id));
    if (unselected.length === 0) return null;

    // Try each unselected connection ID against the index map using both the raw form and
    // a normalised form (strip curly braces) to handle Revit GUID format variations.
    for (const connId of unselected) {
      for (const candidate of [connId, connId.replace(/[{}]/g, '')]) {
        const eid = this.index.uniqueIdToEntityId.get(candidate);
        if (eid !== undefined && !selectedEntityIds.has(eid)) {
          return `${modelId}-${eid}`;
        }
      }
    }
    return null;
  }

  async findConnectedBySystemName(
    sourceEntityId: number,
    selectedEntityIds: Set<number>,
    modelId: string,
    direction: 'forward' | 'backward'
  ): Promise<string | null> {
    if (this.index.domainCache.get(sourceEntityId) !== DomainType.Pipe) return null;

    const systemName = this.index.systemNameCache.get(sourceEntityId);
    if (!systemName) return null;

    const systemElements = this.index.systemNameToEntities.get(systemName);
    if (!systemElements || systemElements.size <= 1) return null;

    const unselectedElements: Array<{ entityId: number; elevation: number; size: number | undefined }> = [];
    for (const entityId of systemElements) {
      if (entityId === sourceEntityId || selectedEntityIds.has(entityId)) continue;
      const elevation = this.index.elevationCache.get(entityId);
      const middleElev = elevation?.middle ?? elevation?.bottom ?? 0;
      unselectedElements.push({ entityId, elevation: middleElev, size: this.index.sizeCache.get(entityId) });
    }

    if (unselectedElements.length === 0) return null;

    const sourceElevation = this.index.elevationCache.get(sourceEntityId);
    const sourceMiddleElev = sourceElevation?.middle ?? sourceElevation?.bottom ?? 0;
    const sourceSize = this.index.sizeCache.get(sourceEntityId);

    unselectedElements.sort((a, b) => a.elevation - b.elevation);
    const elementsAbove = unselectedElements.filter((e) => e.elevation > sourceMiddleElev);
    const elementsBelow = unselectedElements.filter((e) => e.elevation < sourceMiddleElev);
    const elementsAtSameLevel = unselectedElements.filter((e) => Math.abs(e.elevation - sourceMiddleElev) < 50);

    let bestCandidate: { entityId: number; elevation: number; size: number | undefined } | null = null;

    if (direction === 'forward') {
      bestCandidate =
        elementsAbove[0] ??
        elementsAtSameLevel.sort(
          (a, b) => Math.abs(a.entityId - sourceEntityId) - Math.abs(b.entityId - sourceEntityId)
        )[0] ??
        null;
    } else {
      bestCandidate =
        elementsBelow[elementsBelow.length - 1] ??
        elementsAtSameLevel.sort(
          (a, b) => Math.abs(a.entityId - sourceEntityId) - Math.abs(b.entityId - sourceEntityId)
        )[0] ??
        null;
    }

    if (bestCandidate) {
      if (
        sourceSize !== undefined &&
        bestCandidate.size !== undefined &&
        Math.abs(sourceSize - bestCandidate.size) > 5
      ) {
        const sameDirection = direction === 'forward' ? elementsAbove : elementsBelow;
        const sameSizeCandidate = sameDirection.find((e) => e.size !== undefined && Math.abs(e.size - sourceSize) < 5);
        if (sameSizeCandidate) bestCandidate = sameSizeCandidate;
      }
      return `${modelId}-${bestCandidate.entityId}`;
    }
    return null;
  }

  async findConnectedByProximityFromCache(
    sourceEntityId: number,
    sourceConnections: ParsedConnection[],
    sourceDomain: DomainType,
    selectedEntityIds: Set<number>,
    modelId: string
  ): Promise<string | null> {
    const openConnections = sourceConnections.filter((c) => c.point !== null);
    if (openConnections.length === 0) return null;

    const { tier2Proximity: tolerance } = this.config.config().tolerances;
    const { directionAlignment, sizeMatchExact, sizeMatchClose } = this.config.config().scoring;

    let bestMatch: { entityId: number; distance: number; score: number } | null = null;

    for (const [candidateId, candidateConnections] of this.index.parsedConnectionsCache) {
      if (selectedEntityIds.has(candidateId) || candidateId === sourceEntityId) continue;
      const candidateDomain = this.index.domainCache.get(candidateId) || DomainType.None;
      if (sourceDomain !== DomainType.None && candidateDomain !== DomainType.None && sourceDomain !== candidateDomain)
        continue;

      for (const sourceConn of openConnections) {
        if (!sourceConn.point) continue;
        for (const candidateConn of candidateConnections) {
          if (!candidateConn.point) continue;
          const dist = this.bbox.distance3D(sourceConn.point, candidateConn.point);
          if (dist <= tolerance) {
            let score = 100 - dist;
            if (
              sourceConn.direction &&
              candidateConn.direction &&
              this.bbox.areDirectionsOpposite(sourceConn.direction, candidateConn.direction)
            ) {
              score += directionAlignment;
            }
            if (sourceConn.size && candidateConn.size) {
              const sizeDiff = Math.abs(sourceConn.size - candidateConn.size);
              if (sizeDiff < 1) score += sizeMatchExact;
              else if (sizeDiff < 10) score += sizeMatchClose;
            }
            if (!bestMatch || score > bestMatch.score) bestMatch = { entityId: candidateId, distance: dist, score };
          }
        }
      }
    }

    return bestMatch ? `${modelId}-${bestMatch.entityId}` : null;
  }

  async findAdjacentBySystemTemplate(
    sourceEntityId: number,
    selectedEntityIds: Set<number>,
    modelId: string,
    direction: 'forward' | 'backward',
    selectionChain: string[]
  ): Promise<string | null> {
    const sourceSystemTemplate = this.index.systemTemplateCache.get(sourceEntityId);
    const sourceGroupNumber = this.index.groupNumberCache.get(sourceEntityId);
    if (!sourceSystemTemplate && !sourceGroupNumber) return null;

    const sourceServiceType = this.index.serviceTypeCache.get(sourceEntityId);
    const sourceCategory = this.index.categoryCache.get(sourceEntityId);

    const systemEntities = new Set<number>();
    if (sourceSystemTemplate) {
      const templateEntities = this.index.systemTemplateToEntities.get(sourceSystemTemplate);
      if (templateEntities) templateEntities.forEach((id) => systemEntities.add(id));
    }
    if (sourceGroupNumber) {
      const groupEntities = this.index.groupNumberToEntities.get(sourceGroupNumber);
      if (groupEntities) groupEntities.forEach((id) => systemEntities.add(id));
    }

    if (systemEntities.size <= 1) return null;

    let sourceBBox = this.index.boundingBoxCache.get(sourceEntityId);
    if (!sourceBBox) {
      sourceBBox = await this.bbox.getBoundingBoxOnDemand(modelId, sourceEntityId);
      if (sourceBBox) this.index.boundingBoxCache.set(sourceEntityId, sourceBBox);
    }

    const sourceConnections = this.index.parsedConnectionsCache.get(sourceEntityId) || [];
    const sourceOpenConnPoints = sourceConnections
      .filter(
        (c) =>
          c.point && (!c.connectedId || selectedEntityIds.has(this.index.uniqueIdToEntityId.get(c.connectedId) ?? -1))
      )
      .map((c) => c.point!);

    const sourceIsFitting =
      this.index.fittingCache.get(sourceEntityId) ?? sourceCategory?.toLowerCase().includes('fitting') ?? false;
    let currentDirection = this.bbox.getChainDirection(
      selectionChain,
      (id) => this.index.parseElementId(id),
      this.index.boundingBoxCache
    );
    if (!currentDirection)
      currentDirection = this.bbox.getElementAxisDirection(
        sourceEntityId,
        this.index.parsedConnectionsCache,
        this.index.boundingBoxCache
      );

    const sourceCenter = sourceBBox
      ? {
          x: (sourceBBox.min.x + sourceBBox.max.x) / 2,
          y: (sourceBBox.min.y + sourceBBox.max.y) / 2,
          z: (sourceBBox.min.z + sourceBBox.max.z) / 2,
        }
      : null;
    const config = this.config.config();
    const baseTolerance = config.tolerances.tier4Strict;
    const scoring = config.scoring;
    const sourceDomain = this.index.domainCache.get(sourceEntityId);
    const isElectrical = sourceDomain === DomainType.Electrical || sourceCategory?.toLowerCase().includes('conduit');
    const strictTolerance = isElectrical
      ? Math.max(baseTolerance, 1500)
      : this.index.isIfcModel
        ? Math.min(baseTolerance, 100)
        : baseTolerance;
    const systemTooLarge = systemEntities.size > 200;
    const sourceElevation = this.index.elevationCache.get(sourceEntityId);
    const elevationTolerance = 150;

    let bestMatch: {
      entityId: number;
      distance: number;
      score: number;
      category: string | undefined;
      matchType: string;
    } | null = null;

    for (const candidateId of systemEntities) {
      if (candidateId === sourceEntityId || selectedEntityIds.has(candidateId)) continue;

      const candidateCategory = this.index.categoryCache.get(candidateId);
      const candidateServiceType = this.index.serviceTypeCache.get(candidateId);
      const isFitting =
        this.index.fittingCache.get(candidateId) ?? candidateCategory?.toLowerCase().includes('fitting') ?? false;

      if (this.index.hasElevationData && sourceElevation && sourceBBox) {
        const candidateElevation = this.index.elevationCache.get(candidateId);
        let candidateBBoxForElevation = this.index.boundingBoxCache.get(candidateId);
        if (candidateElevation && candidateBBoxForElevation) {
          let elevationMatch = false;
          let matchType: string | null = null;
          let elevationDiff = Infinity;

          const topToBottomDiff = Math.abs(sourceElevation.top - candidateElevation.bottom);
          if (topToBottomDiff <= elevationTolerance) {
            elevationMatch = true;
            matchType = 'top-to-bottom';
            elevationDiff = topToBottomDiff;
          }
          const bottomToTopDiff = Math.abs(sourceElevation.bottom - candidateElevation.top);
          if (bottomToTopDiff <= elevationTolerance && bottomToTopDiff < elevationDiff) {
            elevationMatch = true;
            matchType = 'bottom-to-top';
            elevationDiff = bottomToTopDiff;
          }
          const middleDiff = Math.abs(sourceElevation.middle - candidateElevation.middle);
          if (middleDiff <= elevationTolerance && !elevationMatch) {
            const topDiff = Math.abs(sourceElevation.top - candidateElevation.top);
            const bottomDiff = Math.abs(sourceElevation.bottom - candidateElevation.bottom);
            if (topDiff > elevationTolerance || bottomDiff > elevationTolerance) {
              elevationMatch = true;
              matchType = 'middle-match';
              elevationDiff = middleDiff;
            }
          }

          if (elevationMatch && matchType) {
            const horizontalProximityTolerance = 50;
            const sourceCenterX = (sourceBBox.min.x + sourceBBox.max.x) / 2;
            const sourceCenterY = (sourceBBox.min.y + sourceBBox.max.y) / 2;
            const candCenterX = (candidateBBoxForElevation.min.x + candidateBBoxForElevation.max.x) / 2;
            const candCenterY = (candidateBBoxForElevation.min.y + candidateBBoxForElevation.max.y) / 2;
            const xGap = Math.max(
              0,
              Math.max(sourceBBox.min.x, candidateBBoxForElevation.min.x) -
                Math.min(sourceBBox.max.x, candidateBBoxForElevation.max.x)
            );
            const yGap = Math.max(
              0,
              Math.max(sourceBBox.min.y, candidateBBoxForElevation.min.y) -
                Math.min(sourceBBox.max.y, candidateBBoxForElevation.max.y)
            );
            const hasHorizontalProximity = xGap <= horizontalProximityTolerance && yGap <= horizontalProximityTolerance;
            if (!hasHorizontalProximity) continue;

            const entityIdDist = Math.abs(candidateId - sourceEntityId);
            const entityIdThreshold = isElectrical ? 100 : 30;
            const hasCloseEntityId = entityIdDist <= entityIdThreshold;
            if (systemTooLarge && !isElectrical && !hasCloseEntityId) continue;

            let score = scoring.baseScoreTier4 - elevationDiff * 2;
            if (entityIdDist <= 5) score += 300;
            else if (entityIdDist <= 15) score += 200;
            else if (entityIdDist <= 30) score += 100;
            else score -= 100;

            if (direction === 'forward' && matchType === 'top-to-bottom') score += scoring.directionPreference * 2;
            else if (direction === 'backward' && matchType === 'bottom-to-top')
              score += scoring.directionPreference * 2;
            else if (direction === 'forward' && matchType === 'bottom-to-top') score -= scoring.directionPreference;
            else if (direction === 'backward' && matchType === 'top-to-bottom') score -= scoring.directionPreference;

            if (this.categoriesAreCompatible(sourceCategory || '', candidateCategory || ''))
              score += scoring.categoryCompatible;

            const sourceSize = this.index.sizeCache.get(sourceEntityId);
            const candidateSize = this.index.sizeCache.get(candidateId);
            if (sourceSize !== undefined && candidateSize !== undefined) {
              const sizeDiff = Math.abs(sourceSize - candidateSize);
              if (sizeDiff < 1) score += scoring.sizeMatchExact * 3;
              else if (sizeDiff < 5) score += scoring.sizeMatchClose;
              else {
                score -= 200;
                if (!isFitting) continue;
              }
            }

            if (!bestMatch || score > bestMatch.score)
              bestMatch = {
                entityId: candidateId,
                distance: elevationDiff,
                score,
                category: candidateCategory,
                matchType: 'connpoint',
              };
            continue;
          }
        }
      }

      let candidateBBox = this.index.boundingBoxCache.get(candidateId);
      if (!candidateBBox) {
        candidateBBox = await this.bbox.getBoundingBoxOnDemand(modelId, candidateId);
        if (candidateBBox) this.index.boundingBoxCache.set(candidateId, candidateBBox);
      }

      if (!candidateBBox) continue;

      const sourceIsComputed = this.index.computedBoundingBoxes.has(sourceEntityId);
      const candidateIsComputed = this.index.computedBoundingBoxes.has(candidateId);
      if (sourceIsComputed && candidateIsComputed) continue;

      const adjacency = this.bbox.checkBoundingBoxAdjacency(sourceBBox, candidateBBox, strictTolerance);
      if (!adjacency.isAdjacent) continue;

      let score =
        scoring.baseScoreTier4 - adjacency.minDistance * adjacency.minDistance * scoring.distancePenaltyFactor;
      if (sourceCategory && candidateCategory && this.categoriesAreCompatible(sourceCategory, candidateCategory)) {
        score += scoring.categoryCompatible;
        if (isFitting && !sourceIsFitting) score += scoring.isFittingBonus * 5;
        else if (!isFitting && sourceIsFitting) score += scoring.isFittingBonus * 5;
        else if (isFitting && sourceIsFitting) score -= scoring.isFittingBonus * 2;
        else if (!isFitting && !sourceIsFitting) score -= scoring.isFittingBonus * 3;
      }
      if (sourceServiceType && candidateServiceType && sourceServiceType === candidateServiceType)
        score += scoring.serviceTypeMatch;

      if (sourceCenter && currentDirection) {
        const candidateCenter = {
          x: (candidateBBox.min.x + candidateBBox.max.x) / 2,
          y: (candidateBBox.min.y + candidateBBox.max.y) / 2,
          z: (candidateBBox.min.z + candidateBBox.max.z) / 2,
        };
        const inGrowthDirection = this.bbox.isInGrowthDirection(
          sourceCenter,
          candidateCenter,
          direction,
          currentDirection
        );
        score += inGrowthDirection ? scoring.directionPreference * 2 : -scoring.directionPreference * 2;
      }

      const entityIdDist = Math.abs(candidateId - sourceEntityId);
      if (entityIdDist <= 50) score += Math.max(0, 50 - entityIdDist);

      if (!bestMatch || score > bestMatch.score)
        bestMatch = {
          entityId: candidateId,
          distance: adjacency.minDistance,
          score,
          category: candidateCategory,
          matchType: 'bbox',
        };
    }

    return bestMatch ? `${modelId}-${bestMatch.entityId}` : null;
  }

  async findAdjacentByBoundingBox(
    sourceEntityId: number,
    selectedEntityIds: Set<number>,
    modelId: string,
    direction: 'forward' | 'backward',
    selectionChain: string[]
  ): Promise<string | null> {
    let sourceBBox = this.index.boundingBoxCache.get(sourceEntityId);
    if (!sourceBBox) {
      sourceBBox = await this.bbox.getBoundingBoxOnDemand(modelId, sourceEntityId);
      if (sourceBBox) this.index.boundingBoxCache.set(sourceEntityId, sourceBBox);
    }
    if (!sourceBBox) return null;

    const sourceIsComputed = this.index.computedBoundingBoxes.has(sourceEntityId);
    const sourceCategory = this.index.categoryCache.get(sourceEntityId);
    const sourceSize = this.index.sizeCache.get(sourceEntityId);
    const sourceFabService = this.index.fabricationServiceCache.get(sourceEntityId);
    const sourceConnectors = this.index.connectorTypeCache.get(sourceEntityId) || [];
    const sourceGroupNumber = this.index.groupNumberCache.get(sourceEntityId);

    const config = this.config.config();
    const baseTolerance = config.tolerances.tier3BoundingBox;
    const scoring = config.scoring;
    const sourceDomain = this.index.domainCache.get(sourceEntityId);
    const isElectrical = sourceDomain === DomainType.Electrical || sourceCategory?.toLowerCase().includes('conduit');
    const tolerance = isElectrical
      ? Math.max(baseTolerance, 1500)
      : this.index.isIfcModel
        ? Math.min(baseTolerance, 100)
        : baseTolerance;

    const hasFabricationData = this.index.fabricationServiceCache.size > 0;
    const hasEmOriginData = this.index.emOriginCache.size > 50;
    const sourceHasEmOrigin = this.index.emOriginCache.has(sourceEntityId);
    const useEntityIdWindow = sourceIsComputed && hasFabricationData && !hasEmOriginData;
    const entityIdSearchWindow = useEntityIdWindow ? 50 : Infinity;
    const minEntityId = useEntityIdWindow ? sourceEntityId - entityIdSearchWindow : -Infinity;
    const maxEntityId = useEntityIdWindow ? sourceEntityId + entityIdSearchWindow : Infinity;
    const maxEntityIdDistance = isElectrical ? Infinity : hasEmOriginData ? Infinity : 100;

    const srcCenter = {
      x: (sourceBBox.min.x + sourceBBox.max.x) / 2,
      y: (sourceBBox.min.y + sourceBBox.max.y) / 2,
      z: (sourceBBox.min.z + sourceBBox.max.z) / 2,
    };

    let bestMatch: { entityId: number; distance: number; score: number; matchDetails: string } | null = null;
    const highScoringCandidates: Array<{ entityId: number; distance: number; score: number; matchDetails: string }> =
      [];

    for (const candidateId of this.index.validEntityIds) {
      const entityIdDist = Math.abs(candidateId - sourceEntityId);
      if (!isElectrical && entityIdDist > maxEntityIdDistance) continue;
      if (sourceIsComputed && (candidateId < minEntityId || candidateId > maxEntityId)) continue;
      if (candidateId === sourceEntityId || selectedEntityIds.has(candidateId)) continue;

      const candidateIsComputed = this.index.computedBoundingBoxes.has(candidateId);
      const candidateCategory = this.index.categoryCache.get(candidateId);
      const categoryMatch =
        sourceCategory && candidateCategory && this.categoriesAreCompatible(sourceCategory, candidateCategory);
      if (sourceCategory && !categoryMatch) continue;

      const candidateSize = this.index.sizeCache.get(candidateId);
      const isFitting =
        this.index.fittingCache.get(candidateId) ?? candidateCategory?.toLowerCase().includes('fitting') ?? false;
      if (!isElectrical && sourceSize !== undefined && candidateSize !== undefined && !isFitting) {
        if (Math.abs(sourceSize - candidateSize) > 5) continue;
      }

      let candidateBBox = this.index.boundingBoxCache.get(candidateId);
      if (!candidateBBox) {
        candidateBBox = await this.bbox.getBoundingBoxOnDemand(modelId, candidateId);
        if (candidateBBox) this.index.boundingBoxCache.set(candidateId, candidateBBox);
      }
      if (!candidateBBox) continue;

      const adjacency =
        sourceIsComputed && candidateIsComputed
          ? this.bbox.checkZAxisAdjacency(sourceBBox, candidateBBox, tolerance)
          : this.bbox.checkBoundingBoxAdjacency(sourceBBox, candidateBBox, tolerance);

      if (!adjacency.isAdjacent) continue;

      const matchDetails: string[] = [];
      let score = 0;

      const sourceOrigin = this.index.emOriginCache.get(sourceEntityId);
      const candidateOrigin = this.index.emOriginCache.get(candidateId);

      let originDistanceFt: number | null = null;
      let endpointGapMm: number | null = null;

      if (sourceIsComputed && candidateIsComputed && sourceOrigin && candidateOrigin) {
        const dx = candidateOrigin.x - sourceOrigin.x,
          dy = candidateOrigin.y - sourceOrigin.y,
          dz = candidateOrigin.z - sourceOrigin.z;
        originDistanceFt = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const sourceLengthMm = this.index.lengthCache.get(sourceEntityId);
        const candidateLengthMm = this.index.lengthCache.get(candidateId);
        if (sourceLengthMm && candidateLengthMm) {
          const sourceLengthFt = sourceLengthMm / 304.8,
            candidateLengthFt = candidateLengthMm / 304.8;
          const endpointGapFt = originDistanceFt - (sourceLengthFt / 2 + candidateLengthFt / 2);
          endpointGapMm = endpointGapFt * 304.8;
          if (endpointGapMm > 2000) continue;
        } else if (originDistanceFt > 10) continue;
        matchDetails.push('zOnly');
      } else if (sourceIsComputed && candidateIsComputed && !isElectrical && entityIdDist > 50) continue;

      if (originDistanceFt !== null) {
        if (originDistanceFt < 3) {
          score += 1500;
          matchDetails.push(`CLOSE(${originDistanceFt.toFixed(1)}ft)`);
        } else if (originDistanceFt < 6) {
          score += 1000;
          matchDetails.push(`connected(${originDistanceFt.toFixed(1)}ft)`);
        } else if (originDistanceFt < 10) {
          score += 500;
          matchDetails.push(`near(${originDistanceFt.toFixed(1)}ft)`);
        }
      } else {
        const gapDistance = adjacency.minDistance;
        if (isElectrical) {
          if (gapDistance < 2) {
            score += 200;
            matchDetails.push(`zTouch(${gapDistance.toFixed(1)})`);
          } else if (gapDistance < 30) {
            score += 100;
            matchDetails.push(`zNear(${gapDistance.toFixed(1)})`);
          } else {
            score += 50;
            matchDetails.push(`zGap(${gapDistance.toFixed(1)})`);
          }
        } else {
          if (gapDistance < 2) {
            score += 800;
            matchDetails.push(`TOUCH(${gapDistance.toFixed(1)})`);
          } else if (gapDistance < 30) {
            score += 500;
            matchDetails.push(`near(${gapDistance.toFixed(1)})`);
          } else {
            score += 200;
            matchDetails.push(`gap(${gapDistance.toFixed(1)})`);
          }
        }
      }

      const hasReliableIdCorrelation = originDistanceFt !== null;
      if (hasReliableIdCorrelation) {
        if (entityIdDist <= 5) {
          score += 300;
          matchDetails.push(`seqId(${entityIdDist})`);
        } else if (entityIdDist <= 10) {
          score += 200;
          matchDetails.push(`nearId(${entityIdDist})`);
        } else if (entityIdDist <= 20) {
          score += 100;
          matchDetails.push(`closeId(${entityIdDist})`);
        } else if (entityIdDist > 100) {
          score -= 200;
          matchDetails.push(`farId(${entityIdDist})`);
        }
      } else if (!isElectrical) {
        if (entityIdDist <= 5) {
          score += 100;
          matchDetails.push(`seqId(${entityIdDist})`);
        } else if (entityIdDist <= 10) {
          score += 50;
          matchDetails.push(`nearId(${entityIdDist})`);
        }
      }

      if (categoryMatch) {
        score += scoring.categoryCompatible / 2;
        matchDetails.push('category');
      }
      if (direction === 'forward' && adjacency.relativePosition === 'after') {
        score += scoring.directionPreference;
        matchDetails.push('direction');
      }
      if (direction === 'backward' && adjacency.relativePosition === 'before') {
        score += scoring.directionPreference;
        matchDetails.push('direction');
      }

      const chainDir = this.bbox.getChainDirection(
        selectionChain,
        (id) => this.index.parseElementId(id),
        this.index.boundingBoxCache
      );
      if (chainDir && !sourceIsComputed && !candidateIsComputed) {
        const candCenter = {
          x: (candidateBBox.min.x + candidateBBox.max.x) / 2,
          y: (candidateBBox.min.y + candidateBBox.max.y) / 2,
          z: (candidateBBox.min.z + candidateBBox.max.z) / 2,
        };
        const collinearity = this.bbox.calculateCollinearityScore(
          srcCenter,
          candCenter,
          chainDir,
          isFitting,
          config.geometry
        );
        score += collinearity.score;
      }

      if (sourceSize !== undefined && candidateSize !== undefined) {
        const sizeDiff = Math.abs(sourceSize - candidateSize);
        if (sizeDiff < 1) {
          score += scoring.sizeMatchExact;
          matchDetails.push('exactSize');
        } else if (sizeDiff < 10) {
          score += scoring.sizeMatchClose;
          matchDetails.push('closeSize');
        }
      }

      const candidateFabService = this.index.fabricationServiceCache.get(candidateId);
      if (sourceFabService && candidateFabService && sourceFabService === candidateFabService) {
        score += sourceIsComputed && candidateIsComputed ? scoring.serviceTypeMatch * 2 : scoring.serviceTypeMatch;
        matchDetails.push('fabService');
      } else if (sourceIsComputed && candidateIsComputed && sourceFabService && candidateFabService)
        score -= scoring.serviceTypeMatch;

      const candidateConnectors = this.index.connectorTypeCache.get(candidateId) || [];
      if (
        sourceConnectors.length > 0 &&
        candidateConnectors.length > 0 &&
        this.connectorsAreCompatible(sourceConnectors, candidateConnectors)
      ) {
        score += scoring.sizeMatchClose;
        matchDetails.push('connectors');
      }

      const sourceEndpoints = this.index.connectorEndpointsCache.get(sourceEntityId);
      const candidateEndpoints = this.index.connectorEndpointsCache.get(candidateId);
      if (sourceEndpoints && candidateEndpoints && config.geometry.enableCrossSectionValidation) {
        const connectorMatch = this.checkConnectorEndpointMatch(sourceEndpoints, candidateEndpoints);
        if (connectorMatch.hasMatch) {
          score +=
            isElectrical && originDistanceFt === null ? 50 : Math.max(500, config.geometry.crossSectionMatchBonus * 3);
          matchDetails.push(`connector(${connectorMatch.matchedSize})`);
        } else {
          score +=
            isElectrical && originDistanceFt === null
              ? -100
              : Math.min(-800, config.geometry.crossSectionMismatchPenalty * 2.5);
          matchDetails.push('connectorMismatch');
        }
      }

      const candidateGroupNumber = this.index.groupNumberCache.get(candidateId);
      if (sourceGroupNumber && candidateGroupNumber && sourceGroupNumber === candidateGroupNumber) {
        const groupKey = sourceGroupNumber.startsWith('+') ? sourceGroupNumber : `+${sourceGroupNumber}`;
        const groupSize =
          this.index.groupNumberToEntities.get(sourceGroupNumber)?.size ||
          this.index.groupNumberToEntities.get(groupKey)?.size ||
          0;
        let groupBonus = scoring.categoryCompatible;
        if (groupSize > 100) groupBonus = Math.round(groupBonus * 0.1);
        else if (groupSize > 20) groupBonus = Math.round(groupBonus * 0.5);
        if (groupBonus > 0) {
          score += groupBonus;
          matchDetails.push(`groupNumber(${groupSize})`);
        }
      }

      if (sourceIsComputed && candidateIsComputed && originDistanceFt === null && !isElectrical && entityIdDist <= 50) {
        score += Math.max(0, 100 - entityIdDist * 5);
        matchDetails.push(`nearId(${entityIdDist})`);
      }

      const candidate = {
        entityId: candidateId,
        distance: adjacency.minDistance,
        score,
        matchDetails: matchDetails.join('+') || 'proximity',
      };
      if (sourceIsComputed && candidateIsComputed) highScoringCandidates.push(candidate);
      if (!bestMatch || score > bestMatch.score) bestMatch = candidate;
    }

    if (sourceIsComputed && highScoringCandidates.length > 0 && bestMatch) {
      const topScore = bestMatch.score;
      const nearTopCandidates = highScoringCandidates.filter((c) => c.score >= topScore * 0.9);
      if (nearTopCandidates.length > 1) {
        nearTopCandidates.sort((a, b) => Math.abs(a.entityId - sourceEntityId) - Math.abs(b.entityId - sourceEntityId));
        bestMatch = nearTopCandidates[0];
      }
    }

    if (bestMatch) {
      const hasConnectorMismatch = bestMatch.matchDetails?.includes('connectorMismatch');
      const hasLowScore = bestMatch.score < 0;
      if (hasLowScore && hasConnectorMismatch) return null;
      if (bestMatch.score < -500) return null;
      return `${modelId}-${bestMatch.entityId}`;
    }
    return null;
  }

  async evaluateWithLookAhead(
    candidates: Array<{ elementId: string; score: number; tier: number }>,
    selectedIds: string[],
    direction: 'forward' | 'backward',
    depth: number,
    selectionChain: string[]
  ): Promise<{ elementId: string; score: number; tier: number } | null> {
    const strategyConfig = this.config.config().strategy;
    if (strategyConfig.lookAheadDepth === 0 || depth >= strategyConfig.lookAheadDepth) {
      return candidates.length > 0 ? candidates.reduce((best, curr) => (curr.score > best.score ? curr : best)) : null;
    }
    if (candidates.length <= 1) return candidates[0] || null;

    const topCandidates = [...candidates].sort((a, b) => b.score - a.score).slice(0, 3);
    const evaluatedCandidates: Array<{
      elementId: string;
      score: number;
      tier: number;
      lookAheadScore: number;
      totalScore: number;
    }> = [];

    for (const candidate of topCandidates) {
      const simulatedSelection = [...selectedIds, candidate.elementId];
      const nextResult = await this.getNextConnectedElements(simulatedSelection, direction, selectionChain);
      const lookAheadScore =
        nextResult.elements.length > 0 ? (nextResult.tier !== undefined ? 100 - nextResult.tier * 20 : 50) : -50;
      const totalScore = candidate.score + lookAheadScore * 0.5;
      evaluatedCandidates.push({ ...candidate, lookAheadScore, totalScore });
    }

    const best = evaluatedCandidates.reduce((b, c) => (c.totalScore > b.totalScore ? c : b));
    return { elementId: best.elementId, score: best.score, tier: best.tier };
  }

  async getAllAdjacentEntityIds(entityId: number, excludeEntityIds: Set<number>): Promise<number[]> {
    const adjacentIds: number[] = [];
    const connections = this.index.connectionGraph.get(entityId) || [];
    for (const connUniqueId of connections) {
      const connEntityId = this.index.uniqueIdToEntityId.get(connUniqueId);
      if (connEntityId !== undefined && !excludeEntityIds.has(connEntityId)) adjacentIds.push(connEntityId);
    }

    const bbox = this.index.boundingBoxCache.get(entityId);
    if (bbox) {
      const tolerance = this.index.isIfcModel ? 1500 : 50;
      for (const [candidateEntityId, candidateBbox] of this.index.boundingBoxCache) {
        if (candidateEntityId === entityId || excludeEntityIds.has(candidateEntityId)) continue;
        if (adjacentIds.includes(candidateEntityId)) continue;
        if (this.bbox.areBoundingBoxesAdjacent(bbox, candidateBbox, tolerance)) {
          const entitySystem = this.index.systemTemplateCache.get(entityId);
          const candidateSystem = this.index.systemTemplateCache.get(candidateEntityId);
          if (entitySystem && candidateSystem && entitySystem === candidateSystem) adjacentIds.push(candidateEntityId);
          else if (!entitySystem || !candidateSystem) adjacentIds.push(candidateEntityId);
        }
      }
    }
    return adjacentIds;
  }

  categoriesAreCompatible(cat1: string, cat2: string): boolean {
    const c1 = cat1.toLowerCase(),
      c2 = cat2.toLowerCase();
    if (c1 === c2) return true;
    if (
      (c1.includes('conduit') && (c2.includes('conduit') || c2.includes('fitting'))) ||
      (c2.includes('conduit') && c1.includes('fitting'))
    )
      return true;
    if (
      (c1.includes('pipe') && (c2.includes('pipe') || c2.includes('fitting'))) ||
      (c2.includes('pipe') && c1.includes('fitting'))
    )
      return true;
    if (
      (c1.includes('duct') && (c2.includes('duct') || c2.includes('fitting'))) ||
      (c2.includes('duct') && c1.includes('fitting'))
    )
      return true;
    return false;
  }

  private connectorsAreCompatible(connectors1: string[], connectors2: string[]): boolean {
    return connectors1.length > 0 && connectors2.length > 0;
  }

  private checkConnectorEndpointMatch(
    source: { c1: string; c2: string },
    candidate: { c1: string; c2: string }
  ): { hasMatch: boolean; matchedSize: string | null } {
    const matches: string[] = [];
    if (source.c1 === candidate.c1) matches.push(source.c1);
    if (source.c1 === candidate.c2) matches.push(source.c1);
    if (source.c2 === candidate.c1) matches.push(source.c2);
    if (source.c2 === candidate.c2) matches.push(source.c2);
    const uniqueMatches = [...new Set(matches)];
    return uniqueMatches.length > 0
      ? { hasMatch: true, matchedSize: uniqueMatches[0] }
      : { hasMatch: false, matchedSize: null };
  }
}
