/**
 * Connected Element Selection Service (Facade)
 *
 * Manages incremental "grow selection" feature for connected MEP elements.
 * Delegates to ConnectivityIndexService, BoundingBoxService,
 * ConnectedElementResolverService, and SelectionOperationsService.
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { DomainType } from '../../models/assembly.model';
import { ChainValidationResult } from '../../models/connected-selection-config.model';
import { ViewerIntegrationService } from './viewer-integration.service';
import { ConnectedSelectionConfigService, DetectedDomain } from './connected-selection-config.service';
import { ConnectivityIndexService } from './connectivity-index.service';
import { BoundingBoxService } from './bounding-box.service';
import { ConnectedElementResolverService } from './connected-element-resolver.service';
import { SelectionOperationsService } from './selection-operations.service';
import {
  GrowSelectionResult,
  BoundaryDetectionResult,
  IndexStats,
  ConstrainedSelectionResult,
  ShippingConstraints,
  DEFAULT_SHIPPING_CONSTRAINTS,
} from './connected-selection-types';

// Re-export for backward compatibility
export {
  GrowSelectionResult,
  BoundaryDetectionResult,
  IndexStats,
  ShippingConstraints,
  ConstrainedSelectionResult,
  SMALL_SPOOL_CONSTRAINTS,
  MEDIUM_SPOOL_CONSTRAINTS,
  TRAILER_CONSTRAINTS,
  DEFAULT_SHIPPING_CONSTRAINTS,
} from './connected-selection-types';

@Injectable({ providedIn: 'root' })
export class ConnectedElementSelectionService {
  private viewerIntegration = inject(ViewerIntegrationService);
  private configService = inject(ConnectedSelectionConfigService);
  private index = inject(ConnectivityIndexService);
  private bbox = inject(BoundingBoxService);
  private resolver = inject(ConnectedElementResolverService);
  private selectionOps = inject(SelectionOperationsService);

  // ============================================
  // PUBLIC SIGNALS (Reactive State)
  // ============================================

  private readonly _selectionChain = signal<string[]>([]);
  readonly selectionChain = this._selectionChain.asReadonly();

  readonly isIndexBuilding = this.index.isIndexBuilding;
  readonly indexStats = this.index.indexStats;
  readonly modelQuality = this.index.modelQuality;
  readonly isIndexReady = this.index.isIndexReady;
  /** Revit unique ID → entity index entries; when positive, BOM rows can resolve for 3D select/highlight. */
  readonly elementIdMappingCount = this.index.elementIdMappingCount;

  readonly chainLength = computed(() => this._selectionChain().length);

  private readonly _originalSelection = signal<string[]>([]);
  readonly originalSelection = this._originalSelection.asReadonly();
  private readonly _forwardElements = signal<string[]>([]);
  readonly forwardElements = this._forwardElements.asReadonly();
  private readonly _backwardElements = signal<string[]>([]);
  readonly backwardElements = this._backwardElements.asReadonly();
  readonly forwardCount = computed(() => this._forwardElements().length);
  readonly backwardCount = computed(() => this._backwardElements().length);

  private _pendingAutoConfig = signal<string | null>(null);

  private readonly _previewChain = signal<string[]>([]);
  readonly previewChain = this._previewChain.asReadonly();
  private readonly _isPreviewMode = signal<boolean>(false);
  readonly isPreviewMode = this._isPreviewMode.asReadonly();
  private readonly _hoveredElement = signal<string | null>(null);
  readonly hoveredElement = this._hoveredElement.asReadonly();

  static readonly SIMILAR_CRITERIA = {
    CATEGORY: 'category',
    SIZE: 'size',
    SYSTEM_TYPE: 'systemType',
    SERVICE_TYPE: 'serviceType',
    DOMAIN: 'domain',
  } as const;

  hasLoadedModels(): boolean {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return false;
    const models = viewer.getModels?.() || [];
    return models.some((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
  }

  async buildIndexForCurrentModel(): Promise<boolean> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return false;
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
    if (!model) return false;
    const modelId = model.modelId || model.id;
    if (this.index.indexBuilt && this.index.indexModelId === modelId) return true;
    await this.index.buildIndex(model, modelId);
    return true;
  }

  async growSelection(direction: 'forward' | 'backward', currentSelection: string[]): Promise<GrowSelectionResult> {
    const mode = this.configService.selectionMode().mode;
    return mode === 'bidirectional'
      ? this.growSelectionBidirectional(direction, currentSelection)
      : this.growSelectionIndependent(direction, currentSelection);
  }

  private async growSelectionIndependent(
    direction: 'forward' | 'backward',
    currentSelection: string[]
  ): Promise<GrowSelectionResult> {
    if (currentSelection.length === 0) {
      return { success: false, addedElements: [], totalSelected: 0, message: 'No elements selected', action: 'grow' };
    }

    this.syncChainWithSelection(currentSelection);
    const chain = this._selectionChain();

    const viewer = this.viewerIntegration.getViewerInstance();
    if (viewer && currentSelection.length > 0) {
      const parsed = this.index.parseElementId(currentSelection[0]);
      if (parsed) {
        const models = viewer.getModels?.() || [];
        const model = models.find((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
        if (model && (!this.index.indexBuilt || this.index.indexModelId !== parsed.modelId)) {
          await this.index.buildIndex(model, parsed.modelId);
        }
      }
    }

    const pendingAutoConfigElement = this._pendingAutoConfig();
    if (pendingAutoConfigElement) {
      this.detectAndApplyAutoConfig(pendingAutoConfigElement);
      this._pendingAutoConfig.set(null);
    }

    const result = await this.resolver.getNextConnectedElements(chain, direction, chain);
    if (result.elements.length === 0) {
      return {
        success: false,
        addedElements: [],
        totalSelected: chain.length,
        message: `End of run (${direction})`,
        action: 'grow',
      };
    }

    const newChain = direction === 'forward' ? [...chain, ...result.elements] : [...result.elements, ...chain];
    this._selectionChain.set(newChain);

    const validation = this.selectionOps.validateSelectionChain(newChain);
    return {
      success: true,
      addedElements: result.elements,
      totalSelected: newChain.length,
      message: `+${result.elements.length} element (${newChain.length} total)`,
      tier: result.tier,
      action: 'grow',
      validation,
    };
  }

  private async growSelectionBidirectional(
    direction: 'forward' | 'backward',
    currentSelection: string[]
  ): Promise<GrowSelectionResult> {
    if (currentSelection.length === 0) {
      return { success: false, addedElements: [], totalSelected: 0, message: 'No elements selected', action: 'grow' };
    }

    this.syncChainWithSelection(currentSelection);
    const forwardEls = this._forwardElements();
    const backwardEls = this._backwardElements();

    if (direction === 'forward' && backwardEls.length > 0) return this.shrinkDirection('backward');
    if (direction === 'backward' && forwardEls.length > 0) return this.shrinkDirection('forward');
    return this.growDirectionBidirectional(direction);
  }

  private shrinkDirection(directionToShrink: 'forward' | 'backward'): GrowSelectionResult {
    const forwardEls = [...this._forwardElements()];
    const backwardEls = [...this._backwardElements()];
    const original = this._originalSelection();
    let removedElement: string | undefined;

    if (directionToShrink === 'forward' && forwardEls.length > 0) {
      removedElement = forwardEls.pop();
      this._forwardElements.set(forwardEls);
    } else if (directionToShrink === 'backward' && backwardEls.length > 0) {
      removedElement = backwardEls.pop();
      this._backwardElements.set(backwardEls);
    }

    if (!removedElement) {
      return {
        success: false,
        addedElements: [],
        totalSelected: this._selectionChain().length,
        message: 'Nothing to shrink',
        action: 'shrink',
      };
    }

    const newChain = [...backwardEls].reverse().concat(original, forwardEls);
    this._selectionChain.set(newChain);

    const atOriginal = forwardEls.length === 0 && backwardEls.length === 0;
    const message = atOriginal ? `Back to original (${newChain.length})` : `-1 element (${newChain.length} total)`;

    return {
      success: true,
      addedElements: [],
      removedElements: [removedElement],
      totalSelected: newChain.length,
      message,
      action: 'shrink',
    };
  }

  private async growDirectionBidirectional(direction: 'forward' | 'backward'): Promise<GrowSelectionResult> {
    const chain = this._selectionChain();

    const viewer = this.viewerIntegration.getViewerInstance();
    if (viewer && chain.length > 0) {
      const parsed = this.index.parseElementId(chain[0]);
      if (parsed) {
        const models = viewer.getModels?.() || [];
        const model = models.find((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
        if (model && (!this.index.indexBuilt || this.index.indexModelId !== parsed.modelId)) {
          await this.index.buildIndex(model, parsed.modelId);
        }
      }
    }

    const pendingAutoConfigElement = this._pendingAutoConfig();
    if (pendingAutoConfigElement) {
      this.detectAndApplyAutoConfig(pendingAutoConfigElement);
      this._pendingAutoConfig.set(null);
    }

    const result = await this.resolver.getNextConnectedElements(chain, direction, chain);
    if (result.elements.length === 0) {
      return {
        success: false,
        addedElements: [],
        totalSelected: chain.length,
        message: `End of run (${direction})`,
        action: 'grow',
      };
    }

    const forwardEls = [...this._forwardElements()];
    const backwardEls = [...this._backwardElements()];
    const original = this._originalSelection();

    if (direction === 'forward') {
      forwardEls.push(...result.elements);
      this._forwardElements.set(forwardEls);
    } else {
      backwardEls.push(...result.elements);
      this._backwardElements.set(backwardEls);
    }

    const newChain = [...backwardEls].reverse().concat(original, forwardEls);
    this._selectionChain.set(newChain);

    const validation = this.selectionOps.validateSelectionChain(newChain);
    return {
      success: true,
      addedElements: result.elements,
      totalSelected: newChain.length,
      message: `+${result.elements.length} ${direction} (${newChain.length} total)`,
      tier: result.tier,
      action: 'grow',
      validation,
    };
  }

  syncChainWithSelection(currentSelection: string[]): boolean {
    const chain = this._selectionChain();
    const selectedSet = new Set(currentSelection);
    const chainsMatch = chain.length === currentSelection.length && chain.every((id) => selectedSet.has(id));

    if (!chainsMatch) {
      this._selectionChain.set([...currentSelection]);
      this._originalSelection.set([...currentSelection]);
      this._forwardElements.set([]);
      this._backwardElements.set([]);
      if (this.configService.isAutoMode() && currentSelection.length > 0) {
        this._pendingAutoConfig.set(currentSelection[0]);
      }
      return true;
    }
    return false;
  }

  private detectAndApplyAutoConfig(elementId: string): void {
    const parsed = this.index.parseElementId(elementId);
    if (!parsed) return;

    const entityId = parsed.entityId;
    const domain = this.index.domainCache.get(entityId);
    const category = this.index.categoryCache.get(entityId);

    let detectedDomain: DetectedDomain = 'unknown';
    if (domain) {
      switch (domain) {
        case DomainType.Pipe:
          detectedDomain = 'pipe';
          break;
        case DomainType.Duct:
          detectedDomain = 'duct';
          break;
        case DomainType.Electrical:
          detectedDomain = 'electrical';
          break;
      }
    }
    if (detectedDomain === 'unknown' && category) {
      const lowerCategory = category.toLowerCase();
      if (
        lowerCategory.includes('pipe') ||
        lowerCategory.includes('plumbing') ||
        lowerCategory.includes('sanitary') ||
        lowerCategory.includes('mechanical')
      )
        detectedDomain = 'pipe';
      else if (
        lowerCategory.includes('duct') ||
        lowerCategory.includes('hvac') ||
        lowerCategory.includes('air terminal')
      )
        detectedDomain = 'duct';
      else if (
        lowerCategory.includes('conduit') ||
        lowerCategory.includes('electrical') ||
        lowerCategory.includes('cable') ||
        lowerCategory.includes('wire')
      )
        detectedDomain = 'electrical';
    }

    const quality = this.index.modelQuality();
    if (quality) {
      this.configService.applyAutoDetectedSettingsWithQuality(
        detectedDomain,
        quality.qualityTier,
        quality.modelSource,
        quality.hasFabricationData,
        category || undefined
      );
    } else {
      this.configService.applyAutoDetectedSettings(detectedDomain, category || undefined);
    }
  }

  getChain(): string[] {
    return [...this._selectionChain()];
  }

  enterPreviewMode(): void {
    this._isPreviewMode.set(true);
  }

  async ensureIndexBuilt(): Promise<boolean> {
    const viewer = this.viewerIntegration.getViewerInstance();
    if (!viewer) return false;
    const models = viewer.getModels?.() || [];
    const model = models.find((m: any) => (m.modelId || m.id) && !(m.modelId || m.id)?.includes('markup'));
    if (!model) return false;
    const modelId = model.modelId || model.id;
    if (this.index.indexBuilt && this.index.indexModelId === modelId) return true;
    try {
      await this.index.buildIndex(model, modelId);
      return this.index.indexBuilt;
    } catch (error) {
      console.error('[ConnectedSelection] Error building index:', error);
      return false;
    }
  }

  exitPreviewMode(): void {
    this._isPreviewMode.set(false);
    this._previewChain.set([]);
    this._hoveredElement.set(null);
  }

  async calculatePreviewChain(currentSelection: string[], hoveredElementId: string): Promise<string[]> {
    if (!hoveredElementId) {
      this._previewChain.set([]);
      this._hoveredElement.set(null);
      return [];
    }
    if (this._hoveredElement() === hoveredElementId) return this._previewChain();

    this._hoveredElement.set(hoveredElementId);

    if (currentSelection.length === 0) {
      const preview = [hoveredElementId];
      this._previewChain.set(preview);
      return preview;
    }
    if (currentSelection.includes(hoveredElementId)) {
      this._previewChain.set([...currentSelection]);
      return [...currentSelection];
    }

    try {
      const pathResult = await this.selectionOps.calculatePathToElement(
        currentSelection,
        hoveredElementId,
        this._selectionChain()
      );
      if (pathResult.length > 0) {
        const preview = [...new Set([...currentSelection, ...pathResult])];
        this._previewChain.set(preview);
        return preview;
      }
      this._previewChain.set([...currentSelection]);
      return [...currentSelection];
    } catch (error) {
      console.error('[ConnectedSelection] Error calculating preview chain:', error);
      this._previewChain.set([...currentSelection]);
      return [...currentSelection];
    }
  }

  applyPreviewSelection(): string[] {
    const preview = this._previewChain();
    if (preview.length === 0) return [];

    this._selectionChain.set([...preview]);
    this._originalSelection.set([...preview]);
    this._forwardElements.set([]);
    this._backwardElements.set([]);
    this._previewChain.set([]);
    this._hoveredElement.set(null);
    return preview;
  }

  clearPreview(): void {
    this._previewChain.set([]);
    this._hoveredElement.set(null);
  }

  clearChain(): void {
    this._selectionChain.set([]);
    this._originalSelection.set([]);
    this._forwardElements.set([]);
    this._backwardElements.set([]);
  }

  async selectToFitConstraints(
    currentSelection: string[],
    constraints: ShippingConstraints = DEFAULT_SHIPPING_CONSTRAINTS
  ): Promise<ConstrainedSelectionResult> {
    this.syncChainWithSelection(currentSelection);
    return this.selectionOps.selectToFitConstraints(
      currentSelection,
      this._selectionChain(),
      (chain) => this._selectionChain.set(chain),
      constraints
    );
  }

  async selectAllConnected(currentSelection: string[]): Promise<GrowSelectionResult> {
    this.syncChainWithSelection(currentSelection);
    return this.selectionOps.selectAllConnected(currentSelection, (chain) => this._selectionChain.set(chain));
  }

  async selectLinearRun(
    startElementId: string,
    direction: 'forward' | 'backward' | 'auto',
    maxElements: number,
    stopAtBranches: boolean = true
  ): Promise<GrowSelectionResult> {
    return this.selectionOps.selectLinearRun(
      startElementId,
      direction,
      maxElements,
      stopAtBranches,
      this._selectionChain(),
      (chain) => this._selectionChain.set(chain)
    );
  }

  async selectSimilar(
    referenceElementId: string,
    criteria: string[] = ['category', 'size'],
    scope: 'model' | 'connected' = 'model'
  ): Promise<GrowSelectionResult> {
    return this.selectionOps.selectSimilar(referenceElementId, criteria, scope, (chain) =>
      this._selectionChain.set(chain)
    );
  }

  async selectPath(startElementId: string, endElementId: string): Promise<GrowSelectionResult> {
    return this.selectionOps.selectPath(startElementId, endElementId, (chain) => this._selectionChain.set(chain));
  }

  validateSelectionChain(): ChainValidationResult {
    return this.selectionOps.validateSelectionChain(this._selectionChain());
  }

  // ============================================
  // DELEGATE TO INDEX SERVICE
  // ============================================

  async buildIndex(model: any, modelId: string): Promise<void> {
    return this.index.buildIndex(model, modelId);
  }

  clearIndex(): void {
    this.index.clearIndex();
    this._pendingAutoConfig.set(null);
  }

  isIndexBuiltForModel(modelId: string): boolean {
    return this.index.isIndexBuiltForModel(modelId);
  }

  getIndexModelId(): string {
    return this.index.indexModelId;
  }

  getValidEntityIds(): Set<number> {
    return this.index.validEntityIds;
  }

  getAdaptiveToleranceMultiplier(): number {
    return this.index.getAdaptiveToleranceMultiplier();
  }

  getDetectedSpools() {
    return this.index.getDetectedSpools();
  }

  getCachedDomain(entityId: number) {
    return this.index.getCachedDomain(entityId);
  }

  hasDetectedSpools(): boolean {
    return this.index.hasDetectedSpools();
  }

  entityHasGeometry(entityId: number): boolean {
    return this.index.entityHasGeometry(entityId);
  }

  getSpoolIndexModelId(): string {
    return this.index.getSpoolIndexModelId();
  }

  buildSpoolIndexFromRawData(
    modelId: string,
    entities: {
      entityId: number;
      properties: any[];
      bounds: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | null;
    }[]
  ): void {
    this.index.buildSpoolIndexFromRawData(modelId, entities);
  }

  getAllBranchConnections(entityId: number, selectedEntityIds: Set<number>, modelId: string): string[] {
    const connections = this.index.connectionGraph.get(entityId) || [];
    const result: string[] = [];
    for (const connUniqueId of connections) {
      const connEntityId = this.index.uniqueIdToEntityId.get(connUniqueId);
      if (connEntityId !== undefined && !selectedEntityIds.has(connEntityId)) {
        result.push(`${modelId}-${connEntityId}`);
      }
    }
    return result;
  }
}
