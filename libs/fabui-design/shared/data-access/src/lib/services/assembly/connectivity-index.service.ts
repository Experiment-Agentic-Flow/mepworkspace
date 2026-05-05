/**
 * Connectivity Index Service
 *
 * Manages index-building, property extraction, and caching for connected element selection.
 * Provides the data foundation for tier-based connectivity resolution.
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { DomainType } from '../../models/assembly.model';
import { ModelQualityMetrics } from '../../models/connected-selection-config.model';
import { XYZ } from '../../util/geometry';
import { ViewerIntegrationService } from './viewer-integration.service';
import { ConnectedSelectionConfigService } from './connected-selection-config.service';
import { BoundingBoxService } from './bounding-box.service';

/**
 * Parsed connection information from element properties
 */
export interface ParsedConnection {
  index: number;
  point: XYZ | null;
  direction: XYZ | null;
  size: number | null;
  connectedId: string | null;
}

/**
 * Bounding box type
 */
export interface BoundingBox {
  min: { x: number; y: number; z: number };
  max: { x: number; y: number; z: number };
}

/**
 * Statistics about the connectivity index
 */
export interface IndexStats {
  totalEntities: number;
  withConnections: number;
  withBoundingBoxes: number;
  withSystemTemplate: number;
  uniqueSystems: number;
  withFabricationService: number;
  withConnectorTypes: number;
  withSizes: number;
  withGroupNumber: number;
  uniqueGroupNumbers: number;
  fittingsCount: number;
  withConnectorEndpoints: number;
  buildTimeMs: number;
}

@Injectable({ providedIn: 'root' })
export class ConnectivityIndexService {
  private viewerIntegration = inject(ViewerIntegrationService);
  private configService = inject(ConnectedSelectionConfigService);
  private boundingBoxService = inject(BoundingBoxService);

  // ============================================
  // SIGNALS (Reactive State)
  // ============================================

  private readonly _isIndexBuilding = signal<boolean>(false);
  readonly isIndexBuilding = this._isIndexBuilding.asReadonly();

  private readonly _indexStats = signal<IndexStats | null>(null);
  readonly indexStats = this._indexStats.asReadonly();

  private readonly _modelQuality = signal<ModelQualityMetrics | null>(null);
  readonly modelQuality = this._modelQuality.asReadonly();

  readonly isIndexReady = computed(() => this._indexStats() !== null);

  /**
   * Size of {@link uniqueIdToEntityId} (Revit "Element Unique ID" → viewer entity index).
   * Reactive signal so UI can show when BOM→3D selection mapping is available.
   */
  private readonly _elementIdMappingCount = signal(0);
  readonly elementIdMappingCount = this._elementIdMappingCount.asReadonly();

  // ============================================
  // PROPERTY CACHES (Exposed for sub-services)
  // ============================================

  readonly propertyCache = new Map<string, any[] | null>();
  readonly uniqueIdToEntityId = new Map<string, number>();
  readonly entityIdToUniqueId = new Map<number, string>();
  readonly connectionGraph = new Map<number, string[]>();
  readonly parsedConnectionsCache = new Map<number, ParsedConnection[]>();
  readonly domainCache = new Map<number, DomainType>();
  readonly categoryCache = new Map<number, string>();
  readonly systemTemplateCache = new Map<number, string>();
  readonly serviceTypeCache = new Map<number, string>();
  readonly systemTemplateToEntities = new Map<string, Set<number>>();
  readonly systemNameCache = new Map<number, string>();
  readonly systemNameToEntities = new Map<string, Set<number>>();
  readonly typeNameCache = new Map<number, string>();
  readonly familyNameCache = new Map<number, string>();
  readonly sizeCache = new Map<number, number>();
  readonly fabricationServiceCache = new Map<number, string>();
  readonly connectorTypeCache = new Map<number, string[]>();
  readonly groupNumberCache = new Map<number, string>();
  readonly groupNumberToEntities = new Map<string, Set<number>>();
  readonly spoolTagCache = new Map<number, string>();
  readonly spoolTagToEntities = new Map<string, Set<number>>();
  readonly emOriginCache = new Map<number, { x: number; y: number; z: number }>();
  readonly fittingCache = new Map<number, boolean>();
  readonly connectorEndpointsCache = new Map<number, { c1: string; c2: string }>();
  readonly lengthCache = new Map<number, number>();
  readonly elevationCache = new Map<number, { bottom: number; top: number; middle: number } | null>();

  readonly validEntityIds = new Set<number>();
  readonly computedBoundingBoxes = new Set<number>();
  readonly boundingBoxCache = new Map<number, BoundingBox>();

  indexBuilt = false;
  indexModelId = '';
  spoolIndexModelId = '';
  isIfcModel = false;
  hasElevationData = false;
  private indexBuildPromise: Promise<void> | null = null;

  // ============================================
  // PUBLIC API
  // ============================================

  async buildIndex(model: any, modelId: string): Promise<void> {
    if (this.indexBuilt && this.indexModelId === modelId) return;
    if (this.indexBuildPromise) return this.indexBuildPromise;

    this._isIndexBuilding.set(true);
    this.indexBuildPromise = this._buildConnectivityIndex(model, modelId);
    await this.indexBuildPromise;
    this.indexBuildPromise = null;
    this._isIndexBuilding.set(false);
  }

  clearIndex(): void {
    this.propertyCache.clear();
    this.uniqueIdToEntityId.clear();
    this.entityIdToUniqueId.clear();
    this.connectionGraph.clear();
    this.parsedConnectionsCache.clear();
    this.domainCache.clear();
    this.validEntityIds.clear();
    this.boundingBoxCache.clear();
    this.categoryCache.clear();
    this.systemTemplateCache.clear();
    this.serviceTypeCache.clear();
    this.systemTemplateToEntities.clear();
    this.systemNameCache.clear();
    this.systemNameToEntities.clear();
    this.typeNameCache.clear();
    this.familyNameCache.clear();
    this.sizeCache.clear();
    this.fabricationServiceCache.clear();
    this.connectorTypeCache.clear();
    this.groupNumberCache.clear();
    this.groupNumberToEntities.clear();
    this.spoolTagCache.clear();
    this.spoolTagToEntities.clear();
    this.spoolIndexModelId = '';
    this.computedBoundingBoxes.clear();
    this.emOriginCache.clear();
    this.fittingCache.clear();
    this.connectorEndpointsCache.clear();
    this.lengthCache.clear();
    this.elevationCache.clear();
    this.isIfcModel = false;
    this.hasElevationData = false;
    this.indexBuilt = false;
    this.indexBuildPromise = null;
    this.indexModelId = '';
    this._indexStats.set(null);
    this._modelQuality.set(null);
    this._elementIdMappingCount.set(0);
  }

  private refreshElementIdMappingCount(): void {
    this._elementIdMappingCount.set(this.uniqueIdToEntityId.size);
  }

  isIndexBuiltForModel(modelId: string): boolean {
    return this.indexBuilt && this.indexModelId === modelId;
  }

  getAdaptiveToleranceMultiplier(): number {
    const strategyConfig = this.configService.config().strategy;
    if (!strategyConfig.enableAdaptiveTolerances) return 1.0;
    const quality = this._modelQuality();
    if (!quality) return 1.0;
    if (quality.overallQuality >= strategyConfig.strictToleranceQualityThreshold) return 0.8;
    if (quality.overallQuality >= 50) return 1.0;
    return strategyConfig.lowQualityToleranceMultiplier;
  }

  getDetectedSpools(): Map<string, number[]> {
    const result = new Map<string, number[]>();
    for (const [tag, entityIds] of this.spoolTagToEntities) {
      result.set(tag, Array.from(entityIds));
    }
    return result;
  }

  getCachedDomain(entityId: number): DomainType | undefined {
    return this.domainCache.get(entityId);
  }

  hasDetectedSpools(): boolean {
    return this.spoolTagToEntities.size > 0;
  }

  private static readonly NON_RENDERABLE_CATEGORIES = new Set([
    'rooms',
    'spaces',
    'mep spaces',
    'areas',
    'mass',
  ]);

  /**
   * Best-effort check whether an entity represents visible 3D geometry.
   *
   * Uses a cascade of signals (bounds → category deny-list → MEP domain)
   * because the iframe path often delivers no bounding-box data at all.
   */
  entityHasGeometry(entityId: number): boolean {
    if (this.boundingBoxCache.has(entityId) && !this.computedBoundingBoxes.has(entityId)) {
      return true;
    }

    const category = this.categoryCache.get(entityId);
    if (category && ConnectivityIndexService.NON_RENDERABLE_CATEGORIES.has(category.toLowerCase())) {
      return false;
    }

    if (this.domainCache.has(entityId)) {
      return true;
    }

    if (category) {
      return true;
    }

    return true;
  }

  getSpoolIndexModelId(): string {
    return this.spoolIndexModelId || this.indexModelId;
  }

  buildSpoolIndexFromRawData(
    modelId: string,
    entities: {
      entityId: number;
      properties: any[];
      bounds: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | null;
    }[]
  ): void {
    this.spoolTagCache.clear();
    this.spoolTagToEntities.clear();
    this.spoolIndexModelId = modelId;
    if (!this.indexModelId) {
      this.indexModelId = modelId;
    }

    for (const entity of entities) {
      if (!entity.properties || entity.properties.length === 0) continue;
      const domain = this.extractDomain(entity.properties);
      if (domain !== DomainType.None) {
        this.domainCache.set(entity.entityId, domain);
      }
      const category = this.extractCategory(entity.properties);
      if (category) {
        this.categoryCache.set(entity.entityId, category);
      }
      if (entity.bounds?.min && entity.bounds?.max) {
        this.boundingBoxCache.set(entity.entityId, { min: entity.bounds.min, max: entity.bounds.max });
      }
      const spoolTag = this.extractSpoolTag(entity.properties);
      if (spoolTag) {
        this.spoolTagCache.set(entity.entityId, spoolTag);
        if (!this.spoolTagToEntities.has(spoolTag)) {
          this.spoolTagToEntities.set(spoolTag, new Set());
        }
        this.spoolTagToEntities.get(spoolTag)!.add(entity.entityId);
      }
      const uniqueId = this.extractElementUniqueId(entity.properties);
      if (uniqueId) {
        this.uniqueIdToEntityId.set(uniqueId, entity.entityId);
        const dash = uniqueId.lastIndexOf('-');
        if (dash >= 0) {
          this.uniqueIdToEntityId.set(uniqueId.slice(dash + 1), entity.entityId);
        }
      }
    }
    this.refreshElementIdMappingCount();
  }

  // ============================================
  // PARSING HELPERS
  // ============================================

  parseElementId(elementId: string): { modelId: string; entityId: number } | null {
    const match = elementId.match(/^(.+)-(\d+)$/);
    if (match) {
      return { modelId: match[1], entityId: parseInt(match[2], 10) };
    }
    return null;
  }

  /**
   * Map schedule/BOM element ids (Revit "Element Unique ID" strings or `modelId-entityId`) to
   * viewer selection ids `indexModelId-entityId`. Required because full BOM rows use Revit ids
   * like `docGuid-hexId` which do not match {@link parseElementId}'s decimal-only suffix rule.
   */
  toViewerElementIds(externalIds: string[]): string[] {
    const modelId = this.indexModelId || this.spoolIndexModelId;
    const out: string[] = [];
    const seen = new Set<string>();
    const canResolveUnique =
      !!modelId && (this.indexBuilt || this.uniqueIdToEntityId.size > 0);

    for (const id of externalIds) {
      if (!id?.trim()) continue;
      const parsed = this.parseElementId(id);
      if (parsed) {
        const canon = `${parsed.modelId}-${parsed.entityId}`;
        if (!seen.has(canon)) {
          seen.add(canon);
          out.push(canon);
        }
        continue;
      }
      if (canResolveUnique) {
        let eid = this.uniqueIdToEntityId.get(id);
        if (eid === undefined) {
          const dash = id.lastIndexOf('-');
          if (dash >= 0) {
            eid = this.uniqueIdToEntityId.get(id.slice(dash + 1));
          }
        }
        if (eid !== undefined) {
          const canon = `${modelId}-${eid}`;
          if (!seen.has(canon)) {
            seen.add(canon);
            out.push(canon);
          }
        }
      }
    }
    return out;
  }

  // ============================================
  // PROPERTY EXTRACTION
  // ============================================

  extractElementUniqueId(propertySets: any[]): string | null {
    /** Revit fabrication exports sometimes put Element Unique ID outside the `Data` pset (e.g. IFC-style sets). */
    for (const pset of propertySets) {
      if (!Array.isArray(pset?.properties)) continue;
      for (const prop of pset.properties) {
        if (prop.name === 'Element Unique ID' && prop.value && prop.value !== 'N/A') {
          return prop.value;
        }
      }
    }
    return null;
  }

  extractConnectionIds(propertySets: any[]): string[] {
    const connectedIds: string[] = [];
    for (const pset of propertySets) {
      if (!Array.isArray(pset?.properties)) continue;
      for (const prop of pset.properties) {
        if (prop.name.startsWith('Connection connected object ID-') && prop.value && prop.value !== 'N/A') {
          connectedIds.push(prop.value);
        }
      }
    }
    return connectedIds;
  }

  extractParsedConnections(
    propertySets: any[],
    parseConnectionPoint: (v: string) => XYZ | null,
    parseConnectionDirection: (v: string) => XYZ | null
  ): ParsedConnection[] {
    const connections: ParsedConnection[] = [];
    const seenIndices = new Set<number>();
    for (const pset of propertySets) {
      if (!Array.isArray(pset?.properties)) continue;
      for (let i = 1; i <= 4; i++) {
        if (seenIndices.has(i)) continue;
        const pointProp = pset.properties.find((p: any) => p.name === `Connection Point-${i}`);
        const dirProp = pset.properties.find((p: any) => p.name === `Connection Direction-${i}`);
        const sizeProp = pset.properties.find((p: any) => p.name === `Connection Size-${i}`);
        const connIdProp = pset.properties.find((p: any) => p.name === `Connection connected object ID-${i}`);

        if (pointProp?.value && pointProp.value !== 'N/A') {
          connections.push({
            index: i,
            point: parseConnectionPoint(pointProp?.value),
            direction: parseConnectionDirection(dirProp?.value),
            size: sizeProp?.value && sizeProp.value !== 'N/A' ? parseFloat(sizeProp.value) : null,
            connectedId: connIdProp?.value && connIdProp.value !== 'N/A' ? connIdProp.value : null,
          });
          seenIndices.add(i);
        }
      }
    }
    connections.sort((a, b) => a.index - b.index);
    return connections;
  }

  extractDomain(propertySets: any[]): DomainType {
    for (const pset of propertySets) {
      if (!Array.isArray(pset?.properties)) continue;
      const domainProp = pset.properties.find((p: any) => p.name === 'Domain');
      if (domainProp?.value) {
        const val = domainProp.value.toLowerCase();
        if (val === 'pipe' || val.includes('pipe')) return DomainType.Pipe;
        if (val === 'duct' || val.includes('duct')) return DomainType.Duct;
        if (val === 'electrical' || val.includes('electrical')) return DomainType.Electrical;
      }
    }
    return DomainType.None;
  }

  extractCategory(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const categoryProp = pset.properties.find((p: any) => p.name === 'Category');
        if (categoryProp?.value && typeof categoryProp.value === 'string') return categoryProp.value;
      }
      if (pset.name === 'Pset_ProductRequirements' && Array.isArray(pset.properties)) {
        const categoryProp = pset.properties.find((p: any) => p.name === 'Category');
        if (categoryProp?.value && typeof categoryProp.value === 'string') return categoryProp.value;
      }
    }
    return null;
  }

  extractSystemTemplate(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'System Template');
        if (p?.value && typeof p.value === 'string' && p.value !== 'N/A') return p.value;
      }
    }
    return null;
  }

  extractServiceType(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Service Type');
        if (p?.value && typeof p.value === 'string' && p.value !== 'N/A') return p.value;
      }
    }
    return null;
  }

  extractSystemName(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Mechanical' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'System Name');
        if (p?.value && typeof p.value === 'string' && p.value !== 'N/A') return p.value;
      }
    }
    return null;
  }

  extractTypeName(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Type' || p.name === 'Type Name');
        if (p?.value && typeof p.value === 'string' && p.value !== 'N/A') return p.value;
      }
    }
    return null;
  }

  extractFamilyName(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Family' || p.name === 'Family Name');
        if (p?.value && typeof p.value === 'string' && p.value !== 'N/A') return p.value;
      }
    }
    return null;
  }

  extractElementSize(propertySets: any[]): number | null {
    for (const pset of propertySets) {
      if (pset.name === 'Dimensions' || pset.name === 'Data') {
        if (Array.isArray(pset.properties)) {
          const sizeProp = pset.properties.find(
            (p: any) =>
              p.name === 'Size' ||
              p.name === 'Diameter' ||
              p.name === 'Outside Diameter' ||
              p.name === 'Nominal Diameter'
          );
          if (sizeProp?.value) {
            if (typeof sizeProp.value === 'number') return sizeProp.value;
            if (typeof sizeProp.value === 'string') {
              const numMatch = sizeProp.value.match(/(\d+(?:\.\d+)?)/);
              if (numMatch) return parseFloat(numMatch[1]);
            }
          }
        }
      }
    }
    return null;
  }

  extractFabricationService(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Mechanical' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Fabrication Service');
        if (p?.value && typeof p.value === 'string') return p.value;
      }
    }
    return null;
  }

  extractConnectorTypes(propertySets: any[]): string[] {
    const connectorTypes: string[] = [];
    for (const pset of propertySets) {
      if (Array.isArray(pset.properties)) {
        const connectorProps = pset.properties.filter((p: any) => p.name?.startsWith('eM_Connector') && p.value);
        for (const prop of connectorProps) {
          if (typeof prop.value === 'string' && prop.value.trim()) connectorTypes.push(prop.value.trim());
        }
      }
    }
    return connectorTypes;
  }

  extractEmOrigin(propertySets: any[]): { x: number; y: number; z: number } | null {
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const xProp = pset.properties.find((p: any) => p.name === 'eM_OriginX');
        const yProp = pset.properties.find((p: any) => p.name === 'eM_OriginY');
        const zProp = pset.properties.find((p: any) => p.name === 'eM_OriginZ');
        if (xProp?.value !== undefined && yProp?.value !== undefined && zProp?.value !== undefined) {
          const x = typeof xProp.value === 'number' ? xProp.value : parseFloat(xProp.value);
          const y = typeof yProp.value === 'number' ? yProp.value : parseFloat(yProp.value);
          const z = typeof zProp.value === 'number' ? zProp.value : parseFloat(zProp.value);
          if (!isNaN(x) && !isNaN(y) && !isNaN(z)) return { x, y, z };
        }
      }
    }
    return null;
  }

  extractLength(propertySets: any[]): number | null {
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'eM_CenterlineLength');
        if (p?.value !== undefined) {
          const length = typeof p.value === 'number' ? p.value : parseFloat(p.value);
          if (!isNaN(length) && length > 0) return length;
        }
        const p2 = pset.properties.find((p: any) => p.name === 'eM_Length');
        if (p2?.value !== undefined) {
          const length = typeof p2.value === 'number' ? p2.value : parseFloat(p2.value);
          if (!isNaN(length) && length > 0) return length;
        }
      }
    }
    for (const pset of propertySets) {
      if (pset.name === 'Dimensions' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Length');
        if (p?.value !== undefined) {
          const length = typeof p.value === 'number' ? p.value : parseFloat(p.value);
          if (!isNaN(length) && length > 0) return length;
        }
      }
    }
    return null;
  }

  extractIsFitting(propertySets: any[], category?: string): boolean {
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'eM_Fitting');
        if (p?.value !== undefined) {
          const value = typeof p.value === 'number' ? p.value : parseInt(p.value, 10);
          if (!isNaN(value)) return value === 1;
        }
        const p2 = pset.properties.find((p: any) => p.name === 'eM_Fitting Type');
        if (p2?.value && typeof p2.value === 'string') {
          if (p2.value.toLowerCase() !== 'straight') return true;
        }
      }
    }
    const fittingKeywords = [
      'transition',
      'elbow',
      'tee',
      'cross',
      'reducer',
      'cap',
      'coupling',
      'union',
      'wye',
      'bend',
      'offset',
      'branch',
      'tap',
      'saddle',
      'adapter',
      'bushing',
      'plug',
      'nipple',
      'connector',
    ];
    for (const pset of propertySets) {
      if (pset.name === 'Trimble Connect Identity Data' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Family Name');
        if (p?.value && typeof p.value === 'string') {
          if (fittingKeywords.some((kw) => p.value.toLowerCase().includes(kw))) return true;
        }
      }
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Family' || p.name === 'Family Name');
        if (p?.value && typeof p.value === 'string') {
          if (fittingKeywords.some((kw) => p.value.toLowerCase().includes(kw))) return true;
        }
      }
    }
    if (category?.toLowerCase().includes('fitting')) return true;
    return false;
  }

  extractConnectorEndpoints(propertySets: any[]): { c1: string; c2: string } | null {
    let c1Size: string | null = null;
    let c2Size: string | null = null;
    for (const pset of propertySets) {
      if (pset.name === 'Other' && Array.isArray(pset.properties)) {
        const c1Prop = pset.properties.find((p: any) => p.name === 'VDC C1 SIZE');
        const c2Prop = pset.properties.find((p: any) => p.name === 'VDC C2 SIZE');
        if (c1Prop?.value && typeof c1Prop.value === 'string') c1Size = this.normalizeConnectorSize(c1Prop.value);
        if (c2Prop?.value && typeof c2Prop.value === 'string') c2Size = this.normalizeConnectorSize(c2Prop.value);
        if (c1Size && c2Size) return { c1: c1Size, c2: c2Size };
      }
    }
    let primaryWidth: string | null = null;
    let primaryDepth: string | null = null;
    let secondaryWidth: string | null = null;
    let secondaryDepth: string | null = null;
    for (const pset of propertySets) {
      if (pset.name === 'Primary End' && Array.isArray(pset.properties)) {
        const w = pset.properties.find((p: any) => p.name === 'Main Primary Width' || p.name === 'Primary Width');
        const d = pset.properties.find((p: any) => p.name === 'Main Primary Depth' || p.name === 'Primary Depth');
        if (w?.value) primaryWidth = String(w.value);
        if (d?.value) primaryDepth = String(d.value);
      }
      if (pset.name === 'Secondary End' && Array.isArray(pset.properties)) {
        const w = pset.properties.find((p: any) => p.name === 'Main Secondary Width' || p.name === 'Secondary Width');
        const d = pset.properties.find((p: any) => p.name === 'Main Secondary Depth' || p.name === 'Secondary Depth');
        if (w?.value) secondaryWidth = String(w.value);
        if (d?.value) secondaryDepth = String(d.value);
      }
    }
    if (primaryWidth && primaryDepth)
      c1Size = `${this.normalizeNumericSize(primaryWidth)}x${this.normalizeNumericSize(primaryDepth)}`;
    if (secondaryWidth && secondaryDepth)
      c2Size = `${this.normalizeNumericSize(secondaryWidth)}x${this.normalizeNumericSize(secondaryDepth)}`;
    if (c1Size && !c2Size) c2Size = c1Size;
    if (c1Size && c2Size) return { c1: c1Size, c2: c2Size };
    for (const pset of propertySets) {
      if (pset.name === 'Dimensions' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Size');
        if (p?.value && typeof p.value === 'string') {
          const n = this.normalizeConnectorSize(p.value);
          if (n) return { c1: n, c2: n };
        }
      }
    }
    return null;
  }

  private normalizeConnectorSize(sizeStr: string): string {
    return sizeStr.replace(/["\s]/g, '').toLowerCase().replace(/[øo]/g, '');
  }

  private normalizeNumericSize(value: string): string {
    const num = parseFloat(value);
    return isNaN(num) ? value : num % 1 === 0 ? String(Math.round(num)) : num.toFixed(1).replace(/\.?0+$/, '');
  }

  extractGroupNumber(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (pset.name === 'Identity Data' && Array.isArray(pset.properties)) {
        const p = pset.properties.find((p: any) => p.name === 'Group Number');
        if (p?.value && typeof p.value === 'string' && p.value.trim()) return p.value.trim();
      }
    }
    return null;
  }

  extractSpoolTag(propertySets: any[]): string | null {
    for (const pset of propertySets) {
      if (Array.isArray(pset.properties)) {
        if (pset.name === 'Identity Data') {
          const p = pset.properties.find((p: any) => p.name === 'Spool Tag');
          if (p?.value && typeof p.value === 'string' && p.value.trim()) return p.value.trim();
        }
        const psetName = (pset.name || '').toLowerCase();
        if (psetName.includes('c2f') || psetName.includes('fab')) {
          const p = pset.properties.find((p: any) => p.name === 'SpoolTag' || p.name === 'Spool Tag');
          if (p?.value && typeof p.value === 'string' && p.value.trim()) return p.value.trim();
        }
      }
    }
    return null;
  }

  extractElevationData(propertySets: any[]): { bottom: number; top: number; middle: number } | null {
    for (const pset of propertySets) {
      if (pset.name === 'Constraints' && Array.isArray(pset.properties)) {
        const bottomProp = pset.properties.find((p: any) => p.name === 'Bottom Elevation');
        const topProp = pset.properties.find((p: any) => p.name === 'Top Elevation');
        const middleProp = pset.properties.find((p: any) => p.name === 'Middle Elevation');
        const startMiddleProp = pset.properties.find((p: any) => p.name === 'Start Middle Elevation');
        const endMiddleProp = pset.properties.find((p: any) => p.name === 'End Middle Elevation');
        const elevFromLevelProp = pset.properties.find((p: any) => p.name === 'Elevation from Level');
        const bottom = bottomProp?.value;
        const top = topProp?.value;
        if (typeof bottom === 'number' || typeof top === 'number') {
          let middle = middleProp?.value ?? startMiddleProp?.value ?? endMiddleProp?.value;
          return {
            bottom: typeof bottom === 'number' ? bottom : typeof middle === 'number' ? middle : (top as number),
            top: typeof top === 'number' ? top : typeof middle === 'number' ? middle : (bottom as number),
            middle: typeof middle === 'number' ? middle : ((bottom ?? 0) + (top ?? 0)) / 2,
          };
        }
        const elevFromLevel = elevFromLevelProp?.value;
        if (typeof elevFromLevel === 'number') {
          return { bottom: elevFromLevel, top: elevFromLevel, middle: elevFromLevel };
        }
      }
    }
    return null;
  }

  // ============================================
  // PRIVATE: INDEX BUILDING
  // ============================================

  private async _buildConnectivityIndex(model: any, modelId: string): Promise<void> {
    const startTime = Date.now();
    this.clearIndex();
    this.indexModelId = modelId;
    this.spoolIndexModelId = modelId;

    let foundCount = 0;
    let boundingBoxCount = 0;
    const maxEntityId = 50000;
    const batchSize = 100;
    let consecutiveEmptyBatches = 0;
    const maxConsecutiveEmptyBatches = 10;

    // TrimbimWorker.getProperties iterates property-set IDs from loadPropertyIndex()[entityId].
    // Out-of-range entity indices yield undefined and throw "is not iterable" inside the worker.
    // Entity indices are 0 .. getEntitiesLength() - 1 (see TrimbimWorker getPropertySetIdsFromEntity).
    let entityUpperExclusive = maxEntityId;
    try {
      if (typeof model.getEntitiesLength === 'function') {
        const len = await model.getEntitiesLength();
        if (typeof len === 'number' && Number.isFinite(len) && len >= 0) {
          entityUpperExclusive = Math.min(maxEntityId, Math.max(0, Math.floor(len)));
        }
      }
    } catch {
      /* keep maxEntityId */
    }

    const computeBbox = (props: any[]): BoundingBox | null => {
      const result = this.boundingBoxService.computeBoundingBoxFromProperties(props);
      if (result.isIfcModel) this.isIfcModel = true;
      return result.bbox;
    };

    const parsePoint = (v: string): XYZ | null => {
      if (!v || v === 'N/A') return null;
      try {
        const parts = v.split(',').map((s) => parseFloat(s.trim()));
        if (parts.length === 3 && parts.every((n) => !isNaN(n))) return { x: parts[0], y: parts[1], z: parts[2] };
      } catch {
        /* */
      }
      return null;
    };
    const parseDir = (v: string): XYZ | null => {
      if (!v || v === 'N/A') return null;
      try {
        const parts = (v as string)
          .replace(/[()]/g, '')
          .split(',')
          .map((s) => parseFloat(s.trim()));
        if (parts.length === 3 && parts.every((n) => !isNaN(n))) return { x: parts[0], y: parts[1], z: parts[2] };
      } catch {
        /* */
      }
      return null;
    };

    for (let batchStart = 0; batchStart < entityUpperExclusive; batchStart += batchSize) {
      const batchEnd = Math.min(batchStart + batchSize - 1, entityUpperExclusive - 1);
      for (let entityId = batchStart; entityId <= batchEnd; entityId++) {
        let props: any[] | null = null;
        try {
          const result = await model.getProperties(entityId);
          if (result && Array.isArray(result)) props = result;
        } catch {
          /* */
        }
        if (!props && this.viewerIntegration.getViewerInstance()?.getObjectProperties) {
          try {
            const r = await this.viewerIntegration.getViewerInstance()!.getObjectProperties(`${modelId}-${entityId}`);
            if (r && Array.isArray(r)) props = r;
          } catch {
            /* */
          }
        }
        if (!props && model.getObjectProperties) {
          try {
            const r = await model.getObjectProperties(entityId);
            if (r && Array.isArray(r)) props = r;
          } catch {
            /* */
          }
        }

        if (props && props.length > 0) {
          this.validEntityIds.add(entityId);
          this.propertyCache.set(`${modelId}-${entityId}`, props);

          const category = this.extractCategory(props);
          if (category) this.categoryCache.set(entityId, category);

          const systemTemplate = this.extractSystemTemplate(props);
          const serviceType = this.extractServiceType(props);
          if (systemTemplate) {
            this.systemTemplateCache.set(entityId, systemTemplate);
            if (!this.systemTemplateToEntities.has(systemTemplate))
              this.systemTemplateToEntities.set(systemTemplate, new Set());
            this.systemTemplateToEntities.get(systemTemplate)!.add(entityId);
          }
          if (serviceType) this.serviceTypeCache.set(entityId, serviceType);

          const systemName = this.extractSystemName(props);
          if (systemName) {
            this.systemNameCache.set(entityId, systemName);
            if (!this.systemNameToEntities.has(systemName)) this.systemNameToEntities.set(systemName, new Set());
            this.systemNameToEntities.get(systemName)!.add(entityId);
          }

          const typeName = this.extractTypeName(props);
          const familyName = this.extractFamilyName(props);
          const elementSize = this.extractElementSize(props);
          if (typeName) this.typeNameCache.set(entityId, typeName);
          if (familyName) this.familyNameCache.set(entityId, familyName);
          if (elementSize !== null) this.sizeCache.set(entityId, elementSize);

          const fabricationService = this.extractFabricationService(props);
          const connectorTypes = this.extractConnectorTypes(props);
          const groupNumber = this.extractGroupNumber(props);
          const emOrigin = this.extractEmOrigin(props);
          if (emOrigin) this.emOriginCache.set(entityId, emOrigin);

          const isFitting = this.extractIsFitting(props, category ?? undefined);
          this.fittingCache.set(entityId, isFitting);

          const connectorEndpoints = this.extractConnectorEndpoints(props);
          if (connectorEndpoints) this.connectorEndpointsCache.set(entityId, connectorEndpoints);

          const elementLength = this.extractLength(props);
          if (elementLength !== null) this.lengthCache.set(entityId, elementLength);

          if (fabricationService) this.fabricationServiceCache.set(entityId, fabricationService);
          if (connectorTypes.length > 0) this.connectorTypeCache.set(entityId, connectorTypes);
          if (groupNumber) {
            this.groupNumberCache.set(entityId, groupNumber);
            if (!this.groupNumberToEntities.has(groupNumber)) this.groupNumberToEntities.set(groupNumber, new Set());
            this.groupNumberToEntities.get(groupNumber)!.add(entityId);
          }

          const spoolTag = this.extractSpoolTag(props);
          if (spoolTag) {
            this.spoolTagCache.set(entityId, spoolTag);
            if (!this.spoolTagToEntities.has(spoolTag)) this.spoolTagToEntities.set(spoolTag, new Set());
            this.spoolTagToEntities.get(spoolTag)!.add(entityId);
          }

          const elevationData = this.extractElevationData(props);
          if (elevationData) {
            this.elevationCache.set(entityId, elevationData);
            this.hasElevationData = true;
          }

          let uniqueId = this.extractElementUniqueId(props);
          if (!uniqueId) uniqueId = `${modelId}-entity-${entityId}`;

          // Store under both raw form and brace-stripped form so that connection-ID lookups
          // succeed regardless of whether Revit GUID braces ({…}) are present or absent.
          this.uniqueIdToEntityId.set(uniqueId, entityId);
          const uniqueIdNoBraces = uniqueId.replace(/[{}]/g, '');
          if (uniqueIdNoBraces !== uniqueId) {
            this.uniqueIdToEntityId.set(uniqueIdNoBraces, entityId);
          }

          if (uniqueId !== `${modelId}-entity-${entityId}`) {
            // Also store the suffix after the last '-' for partial lookups.
            const _dash = uniqueId.lastIndexOf('-');
            if (_dash >= 0) {
              this.uniqueIdToEntityId.set(uniqueId.slice(_dash + 1), entityId);
            }
          }
          this.entityIdToUniqueId.set(entityId, uniqueId);

          const connectionIds = this.extractConnectionIds(props);
          this.connectionGraph.set(entityId, connectionIds);

          const parsedConns = this.extractParsedConnections(props, parsePoint, parseDir);
          this.parsedConnectionsCache.set(entityId, parsedConns);

          const domain = this.extractDomain(props);
          this.domainCache.set(entityId, domain);

          foundCount++;
        } else {
          try {
            const entity = await model.getEntity?.(entityId);
            if (entity) {
              this.validEntityIds.add(entityId);
              const entityBounds = entity.bounds || entity.boundingBox;
              if (entityBounds?.min && entityBounds?.max) {
                this.boundingBoxCache.set(entityId, { min: entityBounds.min, max: entityBounds.max });
                boundingBoxCount++;
              }
            }
          } catch {
            /* */
          }
        }
      }

      if (batchStart + batchSize < entityUpperExclusive) await new Promise((r) => setTimeout(r, 5));

      const validInBatch = Array.from({ length: batchEnd - batchStart + 1 }, (_, i) => batchStart + i).filter((id) =>
        this.validEntityIds.has(id)
      ).length;
      if (validInBatch === 0) {
        consecutiveEmptyBatches++;
        if (consecutiveEmptyBatches >= maxConsecutiveEmptyBatches) break;
      } else consecutiveEmptyBatches = 0;
    }

    // Second pass: Bounding boxes
    const viewer = this.viewerIntegration.getViewerInstance();
    for (const entityId of this.validEntityIds) {
      try {
        let bounds: BoundingBox | null = null;
        try {
          const entity = await model.getEntity(entityId);
          const entityBounds = entity?.bounds || entity?.boundingBox;
          if (entityBounds?.min && entityBounds?.max) bounds = { min: entityBounds.min, max: entityBounds.max };
        } catch {
          /* */
        }
        if (!bounds && viewer?.getObjectBounds) {
          try {
            const viewerBounds = await viewer.getObjectBounds(`${modelId}-${entityId}`);
            if (viewerBounds?.min && viewerBounds?.max) bounds = { min: viewerBounds.min, max: viewerBounds.max };
          } catch {
            /* */
          }
        }
        if (!bounds && model.getObjectBounds) {
          try {
            const modelBounds = await model.getObjectBounds(entityId);
            if (modelBounds?.min && modelBounds?.max) bounds = { min: modelBounds.min, max: modelBounds.max };
          } catch {
            /* */
          }
        }
        if (!bounds) {
          const props = this.propertyCache.get(`${modelId}-${entityId}`);
          if (props) {
            bounds = computeBbox(props);
            if (bounds) this.computedBoundingBoxes.add(entityId);
          }
        }
        if (bounds) {
          this.boundingBoxCache.set(entityId, bounds);
          boundingBoxCount++;
        }
      } catch {
        /* */
      }
    }

    this.indexBuilt = true;
    this.refreshElementIdMappingCount();

    const elapsed = Date.now() - startTime;
    let fittingsCount = 0;
    for (const [, isFitting] of this.fittingCache) if (isFitting) fittingsCount++;

    this._indexStats.set({
      totalEntities: this.validEntityIds.size,
      withConnections: foundCount,
      withBoundingBoxes: boundingBoxCount,
      withSystemTemplate: this.systemTemplateCache.size,
      uniqueSystems: this.systemTemplateToEntities.size,
      withFabricationService: this.fabricationServiceCache.size,
      withConnectorTypes: this.connectorTypeCache.size,
      withSizes: this.sizeCache.size,
      withGroupNumber: this.groupNumberCache.size,
      uniqueGroupNumbers: this.groupNumberToEntities.size,
      fittingsCount,
      withConnectorEndpoints: this.connectorEndpointsCache.size,
      buildTimeMs: elapsed,
    });

    this._calculateModelQuality(this.validEntityIds.size, foundCount, boundingBoxCount, this.systemTemplateCache.size);
  }

  private _calculateModelQuality(
    totalEntities: number,
    withConnections: number,
    withBoundingBoxes: number,
    withSystemTemplate: number
  ): void {
    if (totalEntities === 0) {
      this._modelQuality.set(null);
      return;
    }
    const connectionDataCoverage = (withConnections / totalEntities) * 100;
    const bboxReliability =
      ((withBoundingBoxes - this.computedBoundingBoxes.size) / Math.max(withBoundingBoxes, 1)) * 100;
    const systemTemplateConsistency = (withSystemTemplate / totalEntities) * 100;
    const systemNameCoverage = (this.systemNameCache.size / totalEntities) * 100;
    const connectorEndpointCoverage = (this.connectorEndpointsCache.size / totalEntities) * 100;
    const hasEmOrigin = this.emOriginCache.size > totalEntities * 0.1;
    const hasConnectorEndpoints = this.connectorEndpointsCache.size > totalEntities * 0.1;
    const hasFabricationService = this.fabricationServiceCache.size > totalEntities * 0.1;
    const hasFabricationData = hasEmOrigin || hasConnectorEndpoints || hasFabricationService;
    let modelSource: 'fabrication' | 'standard' | 'legacy' = hasFabricationData
      ? 'fabrication'
      : bboxReliability > 70
        ? 'standard'
        : 'legacy';
    let totalSize = 0,
      sizeCount = 0;
    for (const [, bbox] of this.boundingBoxCache) {
      const dx = Math.abs(bbox.max.x - bbox.min.x),
        dy = Math.abs(bbox.max.y - bbox.min.y),
        dz = Math.abs(bbox.max.z - bbox.min.z);
      totalSize += Math.max(dx, dy, dz);
      sizeCount++;
    }
    const averageElementSize = sizeCount > 0 ? totalSize / sizeCount : 0;
    const overallQuality = Math.round(
      connectionDataCoverage * 0.4 + Math.max(0, bboxReliability) * 0.3 + systemTemplateConsistency * 0.3
    );
    let qualityTier: 'excellent' | 'good' | 'fair' | 'poor';
    if (connectionDataCoverage > 80 || systemNameCoverage > 50) qualityTier = 'excellent';
    else if (connectionDataCoverage > 50 || systemTemplateConsistency > 70) qualityTier = 'good';
    else if (bboxReliability > 70 && this.computedBoundingBoxes.size < totalEntities * 0.3) qualityTier = 'fair';
    else qualityTier = 'poor';

    this._modelQuality.set({
      connectionDataCoverage: Math.round(connectionDataCoverage),
      bboxReliability: Math.round(Math.max(0, bboxReliability)),
      systemTemplateConsistency: Math.round(systemTemplateConsistency),
      averageElementSize,
      overallQuality,
      qualityTier,
      modelSource,
      hasFabricationData,
      systemNameCoverage: Math.round(systemNameCoverage),
      connectorEndpointCoverage: Math.round(connectorEndpointCoverage),
    });
  }
}
