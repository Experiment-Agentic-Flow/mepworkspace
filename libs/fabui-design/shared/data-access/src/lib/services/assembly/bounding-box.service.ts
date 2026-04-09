/**
 * Bounding Box Service
 *
 * Geometry, adjacency, and shape logic for connected element selection.
 * Pure geometry operations and bounding box utilities.
 */

import { Injectable, inject } from '@angular/core';
import { XYZ } from '../../util/geometry';
import { ViewerIntegrationService } from './viewer-integration.service';
import type { BoundingBox, ParsedConnection } from './connectivity-index.service';
import type { ShippingConstraints } from './connected-selection-types';

export type { BoundingBox };

@Injectable({ providedIn: 'root' })
export class BoundingBoxService {
  private viewerIntegration = inject(ViewerIntegrationService);

  areBoundingBoxesAdjacent(bbox1: BoundingBox, bbox2: BoundingBox, tolerance: number): boolean {
    const xOverlap = bbox1.min.x - tolerance <= bbox2.max.x && bbox1.max.x + tolerance >= bbox2.min.x;
    const yOverlap = bbox1.min.y - tolerance <= bbox2.max.y && bbox1.max.y + tolerance >= bbox2.min.y;
    const zOverlap = bbox1.min.z - tolerance <= bbox2.max.z && bbox1.max.z + tolerance >= bbox2.min.z;
    return xOverlap && yOverlap && zOverlap;
  }

  calculateBoundingBoxDistance(bbox1: BoundingBox, bbox2: BoundingBox): number {
    const xGap = Math.max(0, bbox2.min.x - bbox1.max.x, bbox1.min.x - bbox2.max.x);
    const yGap = Math.max(0, bbox2.min.y - bbox1.max.y, bbox1.min.y - bbox2.max.y);
    const zGap = Math.max(0, bbox2.min.z - bbox1.max.z, bbox1.min.z - bbox2.max.z);
    return Math.sqrt(xGap * xGap + yGap * yGap + zGap * zGap);
  }

  checkBoundingBoxAdjacency(
    box1: BoundingBox,
    box2: BoundingBox,
    tolerance: number
  ): { isAdjacent: boolean; minDistance: number; relativePosition: 'before' | 'after' | 'unknown' } {
    const gapX = Math.max(0, box1.min.x - box2.max.x, box2.min.x - box1.max.x);
    const gapY = Math.max(0, box1.min.y - box2.max.y, box2.min.y - box1.max.y);
    const gapZ = Math.max(0, box1.min.z - box2.max.z, box2.min.z - box1.max.z);
    const minDistance = Math.sqrt(gapX * gapX + gapY * gapY + gapZ * gapZ);
    const isAdjacent = minDistance <= tolerance;
    const center1 = {
      x: (box1.min.x + box1.max.x) / 2,
      y: (box1.min.y + box1.max.y) / 2,
      z: (box1.min.z + box1.max.z) / 2,
    };
    const center2 = {
      x: (box2.min.x + box2.max.x) / 2,
      y: (box2.min.y + box2.max.y) / 2,
      z: (box2.min.z + box2.max.z) / 2,
    };
    const diffX = Math.abs(center2.x - center1.x),
      diffY = Math.abs(center2.y - center1.y),
      diffZ = Math.abs(center2.z - center1.z);
    let relativePosition: 'before' | 'after' | 'unknown' = 'unknown';
    if (diffX >= diffY && diffX >= diffZ) relativePosition = center2.x > center1.x ? 'after' : 'before';
    else if (diffY >= diffX && diffY >= diffZ) relativePosition = center2.y > center1.y ? 'after' : 'before';
    else relativePosition = center2.z > center1.z ? 'after' : 'before';
    return { isAdjacent, minDistance, relativePosition };
  }

  checkZAxisAdjacency(
    box1: BoundingBox,
    box2: BoundingBox,
    tolerance: number
  ): { isAdjacent: boolean; minDistance: number; relativePosition: 'before' | 'after' | 'unknown' } {
    const gapZ = Math.max(0, box1.min.z - box2.max.z, box2.min.z - box1.max.z);
    const zOverlap = box1.max.z >= box2.min.z && box2.max.z >= box1.min.z;
    const isAdjacent = zOverlap || gapZ <= tolerance;
    const center1Z = (box1.min.z + box1.max.z) / 2;
    const center2Z = (box2.min.z + box2.max.z) / 2;
    const relativePosition: 'before' | 'after' | 'unknown' =
      center2Z > center1Z ? 'after' : center2Z < center1Z ? 'before' : 'unknown';
    return { isAdjacent, minDistance: gapZ, relativePosition };
  }

  calculateCombinedBoundingBox(
    elementIds: string[],
    parseElementId: (id: string) => { modelId: string; entityId: number } | null,
    bboxCache: Map<number, BoundingBox>
  ): BoundingBox | null {
    if (elementIds.length === 0) return null;
    let combinedMin = { x: Infinity, y: Infinity, z: Infinity };
    let combinedMax = { x: -Infinity, y: -Infinity, z: -Infinity };
    let foundAny = false;
    for (const elementId of elementIds) {
      const parsed = parseElementId(elementId);
      if (!parsed) continue;
      const bbox = bboxCache.get(parsed.entityId);
      if (!bbox) continue;
      foundAny = true;
      combinedMin.x = Math.min(combinedMin.x, bbox.min.x);
      combinedMin.y = Math.min(combinedMin.y, bbox.min.y);
      combinedMin.z = Math.min(combinedMin.z, bbox.min.z);
      combinedMax.x = Math.max(combinedMax.x, bbox.max.x);
      combinedMax.y = Math.max(combinedMax.y, bbox.max.y);
      combinedMax.z = Math.max(combinedMax.z, bbox.max.z);
    }
    return foundAny ? { min: combinedMin, max: combinedMax } : null;
  }

  getBoundingBoxDimensions(bbox: BoundingBox): { length: number; width: number; height: number } {
    const dims = [bbox.max.x - bbox.min.x, bbox.max.y - bbox.min.y, bbox.max.z - bbox.min.z].sort((a, b) => b - a);
    return { length: dims[0], width: dims[1], height: dims[2] };
  }

  fitsInConstraints(bbox: BoundingBox, constraints: ShippingConstraints): boolean {
    const dims = this.getBoundingBoxDimensions(bbox);
    return (
      dims.length <= constraints.maxLength && dims.width <= constraints.maxWidth && dims.height <= constraints.maxHeight
    );
  }

  async getBoundingBoxOnDemand(modelId: string, entityId: number): Promise<BoundingBox | null> {
    const viewer = this.viewerIntegration.getViewerInstance();
    const fullId = `${modelId}-${entityId}`;
    if (viewer?.getObjectBounds) {
      try {
        const bounds = await viewer.getObjectBounds(fullId);
        if (bounds?.min && bounds?.max) return { min: bounds.min, max: bounds.max };
      } catch {
        /* */
      }
    }
    const models = viewer?.getModels?.() || [];
    for (const model of models) {
      const mId = model.modelId || model.id;
      if (mId !== modelId) continue;
      if (model.getObjectBounds) {
        try {
          const bounds = await model.getObjectBounds(entityId);
          if (bounds?.min && bounds?.max) return { min: bounds.min, max: bounds.max };
        } catch {
          /* */
        }
      }
      if (model.getEntity) {
        try {
          const entity = await model.getEntity(entityId);
          const entityBounds = entity?.bounds || entity?.boundingBox;
          if (entityBounds?.min && entityBounds?.max) return { min: entityBounds.min, max: entityBounds.max };
        } catch {
          /* */
        }
      }
      if (model.root) {
        const nodeBounds = this.findNodeBoundsById(model.root, entityId, 10);
        if (nodeBounds) return nodeBounds;
      }
    }
    return null;
  }

  findNodeBoundsById(node: any, entityId: number, maxDepth: number): BoundingBox | null {
    if (!node || maxDepth <= 0) return null;
    try {
      const nodeId = node.entityId || node.id || node.objectId;
      if (nodeId === entityId) {
        const bounds = node.bounds || node.boundingBox || node.bbox || node.aabb;
        if (bounds?.min && bounds?.max) return { min: bounds.min, max: bounds.max };
        if (node.geometry?.boundingBox) {
          const bb = node.geometry.boundingBox;
          if (bb.min && bb.max) return { min: bb.min, max: bb.max };
        }
      }
      const children = node.children || node._children || [];
      if (Array.isArray(children)) {
        for (const child of children) {
          const result = this.findNodeBoundsById(child, entityId, maxDepth - 1);
          if (result) return result;
        }
      }
    } catch {
      /* */
    }
    return null;
  }

  computeBoundingBoxFromProperties(propertySets: any[]): { bbox: BoundingBox | null; isIfcModel?: boolean } {
    for (const pset of propertySets) {
      if (pset.name === 'OrientedBoundingBox' && Array.isArray(pset.properties)) {
        const getProp = (name: string): number | null => {
          const prop = pset.properties.find((p: any) => p.name === name);
          return typeof prop?.value === 'number' ? prop.value : null;
        };
        const ox = getProp('OX'),
          oy = getProp('OY'),
          oz = getProp('OZ');
        const xx = getProp('XX') ?? 0,
          xy = getProp('XY') ?? 0,
          xz = getProp('XZ') ?? 0;
        const yx = getProp('YX') ?? 0,
          yy = getProp('YY') ?? 0,
          yz = getProp('YZ') ?? 0;
        const zx = getProp('ZX') ?? 0,
          zy = getProp('ZY') ?? 0,
          zz = getProp('ZZ') ?? 0;
        if (ox !== null && oy !== null && oz !== null) {
          const corners = [
            { x: ox, y: oy, z: oz },
            { x: ox + xx, y: oy + xy, z: oz + xz },
            { x: ox + yx, y: oy + yy, z: oz + yz },
            { x: ox + zx, y: oy + zy, z: oz + zz },
            { x: ox + xx + yx, y: oy + xy + yy, z: oz + xz + yz },
            { x: ox + xx + zx, y: oy + xy + zy, z: oz + xz + zz },
            { x: ox + yx + zx, y: oy + yy + zy, z: oz + yz + zz },
            { x: ox + xx + yx + zx, y: oy + xy + yy + zy, z: oz + xz + yz + zz },
          ];
          return {
            bbox: {
              min: {
                x: Math.min(...corners.map((c) => c.x)),
                y: Math.min(...corners.map((c) => c.y)),
                z: Math.min(...corners.map((c) => c.z)),
              },
              max: {
                x: Math.max(...corners.map((c) => c.x)),
                y: Math.max(...corners.map((c) => c.y)),
                z: Math.max(...corners.map((c) => c.z)),
              },
            },
            isIfcModel: true,
          };
        }
      }
    }
    for (const pset of propertySets) {
      if (pset.name === 'CalculatedGeometryValues' && Array.isArray(pset.properties)) {
        const getProp = (name: string): number | null => {
          const prop = pset.properties.find((p: any) => p.name === name);
          return typeof prop?.value === 'number' ? prop.value : null;
        };
        const cogX = getProp('CenterOfGravityX'),
          cogY = getProp('CenterOfGravityY'),
          cogZ = getProp('CenterOfGravityZ');
        if (cogX !== null && cogY !== null && cogZ !== null) {
          const h = 200;
          return {
            bbox: { min: { x: cogX - h, y: cogY - h, z: cogZ - h }, max: { x: cogX + h, y: cogY + h, z: cogZ + h } },
          };
        }
      }
    }
    let lowerZ: number | null = null,
      upperZ: number | null = null,
      middleElevation: number | null = null,
      length: number | null = null,
      diameter: number | null = null,
      end1ToEnd2: number | null = null;
    for (const pset of propertySets) {
      if (!Array.isArray(pset.properties)) continue;
      for (const prop of pset.properties) {
        const v = prop.value;
        if (prop.name === 'Lower End Bottom Elevation' && typeof v === 'number') lowerZ = v;
        else if (prop.name === 'Upper End Top Elevation' && typeof v === 'number') upperZ = v;
        else if (prop.name === 'Middle Elevation' && typeof v === 'number') middleElevation = v;
        else if (prop.name === 'Length' && typeof v === 'number') length = v;
        else if (prop.name === 'End1ToEnd2' && typeof v === 'number') end1ToEnd2 = v;
        else if (
          (prop.name === 'Outside Diameter' || prop.name === 'Fitting Outside Diameter') &&
          typeof v === 'string'
        ) {
          const m = v.match(/(\d+(?:\/\d+)?)/);
          if (m)
            diameter = m[1].includes('/')
              ? (parseFloat(m[1].split('/')[0]) / parseFloat(m[1].split('/')[1])) * 25.4
              : parseFloat(m[1]) * 25.4;
        }
      }
    }
    if (lowerZ === null && upperZ === null && middleElevation === null) return { bbox: null };
    if (!diameter) diameter = 50;
    let minZ: number, maxZ: number;
    if (lowerZ !== null && upperZ !== null) {
      minZ = lowerZ;
      maxZ = upperZ;
    } else if (middleElevation !== null && (length || end1ToEnd2)) {
      const half = (length || end1ToEnd2)! / 2;
      minZ = middleElevation - half;
      maxZ = middleElevation + half;
    } else if (middleElevation !== null) {
      minZ = middleElevation - diameter;
      maxZ = middleElevation + diameter;
    } else return { bbox: null };
    const h = diameter / 2;
    return { bbox: { min: { x: -h, y: -h, z: minZ }, max: { x: h, y: h, z: maxZ } } };
  }

  getChainDirection(
    chain: string[],
    parseElementId: (id: string) => { modelId: string; entityId: number } | null,
    bboxCache: Map<number, BoundingBox>
  ): XYZ | null {
    if (chain.length < 2) return null;
    const firstParsed = parseElementId(chain[0]);
    const lastParsed = parseElementId(chain[chain.length - 1]);
    if (!firstParsed || !lastParsed) return null;
    const firstBBox = bboxCache.get(firstParsed.entityId);
    const lastBBox = bboxCache.get(lastParsed.entityId);
    if (!firstBBox || !lastBBox) return null;
    const firstCenter = {
      x: (firstBBox.min.x + firstBBox.max.x) / 2,
      y: (firstBBox.min.y + firstBBox.max.y) / 2,
      z: (firstBBox.min.z + firstBBox.max.z) / 2,
    };
    const lastCenter = {
      x: (lastBBox.min.x + lastBBox.max.x) / 2,
      y: (lastBBox.min.y + lastBBox.max.y) / 2,
      z: (lastBBox.min.z + lastBBox.max.z) / 2,
    };
    const dx = lastCenter.x - firstCenter.x,
      dy = lastCenter.y - firstCenter.y,
      dz = lastCenter.z - firstCenter.z;
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (length < 0.001) return null;
    return { x: dx / length, y: dy / length, z: dz / length };
  }

  getElementAxisDirection(
    entityId: number,
    parsedConnectionsCache: Map<number, ParsedConnection[]>,
    bboxCache: Map<number, BoundingBox>
  ): XYZ | null {
    const connections = parsedConnectionsCache.get(entityId);
    if (connections && connections.length >= 2) {
      const p1 = connections[0].point,
        p2 = connections[1].point;
      if (p1 && p2) {
        const dx = p2.x - p1.x,
          dy = p2.y - p1.y,
          dz = p2.z - p1.z;
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (length > 0.001) return { x: dx / length, y: dy / length, z: dz / length };
      }
    }
    const bbox = bboxCache.get(entityId);
    if (bbox) {
      const dx = Math.abs(bbox.max.x - bbox.min.x),
        dy = Math.abs(bbox.max.y - bbox.min.y),
        dz = Math.abs(bbox.max.z - bbox.min.z);
      if (dx >= dy && dx >= dz && dx > 0.001) return { x: 1, y: 0, z: 0 };
      if (dy >= dx && dy >= dz && dy > 0.001) return { x: 0, y: 1, z: 0 };
      if (dz > 0.001) return { x: 0, y: 0, z: 1 };
    }
    return null;
  }

  isInGrowthDirection(
    sourceCenter: XYZ,
    candidateCenter: XYZ,
    direction: 'forward' | 'backward',
    chainDirection: XYZ | null
  ): boolean {
    const toCandidate = {
      x: candidateCenter.x - sourceCenter.x,
      y: candidateCenter.y - sourceCenter.y,
      z: candidateCenter.z - sourceCenter.z,
    };
    if (chainDirection) {
      const dot = this.dotProduct(toCandidate, chainDirection);
      return direction === 'forward' ? dot > 0 : dot < 0;
    }
    return true;
  }

  getAxisVector(axis: 'x' | 'y' | 'z'): XYZ {
    switch (axis) {
      case 'x':
        return { x: 1, y: 0, z: 0 };
      case 'y':
        return { x: 0, y: 1, z: 0 };
      case 'z':
        return { x: 0, y: 0, z: 1 };
    }
  }

  classifyElementShape(
    bbox: BoundingBox,
    geometryConfig: { shapeLinearThreshold: number }
  ): {
    shape: 'linear' | 'planar' | 'cubic';
    dominantAxis: 'x' | 'y' | 'z' | null;
    elongationRatio: number;
    description: string;
  } {
    const dx = Math.abs(bbox.max.x - bbox.min.x),
      dy = Math.abs(bbox.max.y - bbox.min.y),
      dz = Math.abs(bbox.max.z - bbox.min.z);
    const dims = [
      { axis: 'x' as const, size: dx },
      { axis: 'y' as const, size: dy },
      { axis: 'z' as const, size: dz },
    ].sort((a, b) => b.size - a.size);
    const [largest, middle, smallest] = [dims[0].size, dims[1].size, dims[2].size];
    if (middle < 0.001)
      return { shape: 'linear', dominantAxis: dims[0].axis, elongationRatio: 100, description: 'degenerate-linear' };
    const elongationRatio = largest / middle;
    const flatnessRatio = middle / (smallest || 0.001);
    if (elongationRatio >= geometryConfig.shapeLinearThreshold)
      return {
        shape: 'linear',
        dominantAxis: dims[0].axis,
        elongationRatio,
        description: `linear-${dims[0].axis}(${elongationRatio.toFixed(1)}:1)`,
      };
    if (flatnessRatio >= geometryConfig.shapeLinearThreshold && elongationRatio < 2)
      return {
        shape: 'planar',
        dominantAxis: dims[2].axis,
        elongationRatio: flatnessRatio,
        description: `planar-${dims[2].axis}(${flatnessRatio.toFixed(1)}:1)`,
      };
    return {
      shape: 'cubic',
      dominantAxis: null,
      elongationRatio,
      description: `cubic(${elongationRatio.toFixed(1)}:1)`,
    };
  }

  calculateShapeMatchScore(
    sourceShape: ReturnType<BoundingBoxService['classifyElementShape']>,
    candidateShape: ReturnType<BoundingBoxService['classifyElementShape']>,
    hasDirectionChange: boolean,
    geometryConfig: { enableShapeClassification: boolean; shapeMatchBonus: number; shapeMismatchPenalty: number }
  ): { score: number; description: string } {
    if (!geometryConfig.enableShapeClassification) return { score: 0, description: 'shape-disabled' };
    const srcShape = sourceShape.shape,
      candShape = candidateShape.shape;
    if (srcShape === 'linear' && candShape === 'linear')
      return { score: geometryConfig.shapeMatchBonus, description: 'linear-linear' };
    if ((srcShape === 'linear' && candShape === 'cubic') || (srcShape === 'cubic' && candShape === 'linear')) {
      const bonus = hasDirectionChange
        ? geometryConfig.shapeMatchBonus
        : Math.round(geometryConfig.shapeMatchBonus * 0.5);
      return { score: bonus, description: hasDirectionChange ? 'linear-cubic-corner' : 'linear-cubic' };
    }
    if (srcShape === 'cubic' && candShape === 'cubic')
      return { score: geometryConfig.shapeMismatchPenalty, description: 'cubic-cubic-penalty' };
    return { score: 0, description: 'planar-neutral' };
  }

  calculateCollinearityScore(
    sourceCenter: XYZ,
    candidateCenter: XYZ,
    chainDirection: XYZ | null,
    candidateIsFitting: boolean,
    geometryConfig: { enableCollinearity: boolean; collinearityBonus: number; perpendicularPenalty: number }
  ): { score: number; alignment: number; description: string } {
    if (!geometryConfig.enableCollinearity) return { score: 0, alignment: 1, description: 'collinearity-disabled' };
    if (!chainDirection) return { score: 0, alignment: 1, description: 'no-chain-direction' };
    const toCandidate = {
      x: candidateCenter.x - sourceCenter.x,
      y: candidateCenter.y - sourceCenter.y,
      z: candidateCenter.z - sourceCenter.z,
    };
    const length = Math.sqrt(
      toCandidate.x * toCandidate.x + toCandidate.y * toCandidate.y + toCandidate.z * toCandidate.z
    );
    if (length < 0.001) return { score: 0, alignment: 1, description: 'zero-distance' };
    const normalized = { x: toCandidate.x / length, y: toCandidate.y / length, z: toCandidate.z / length };
    const dotProduct = Math.abs(
      normalized.x * chainDirection.x + normalized.y * chainDirection.y + normalized.z * chainDirection.z
    );
    const alignment = Math.min(1.0, dotProduct);
    let score = 0;
    let description = '';
    if (alignment > 0.95) {
      score = geometryConfig.collinearityBonus;
      description = 'collinear';
    } else if (alignment > 0.7) {
      score = Math.round(geometryConfig.collinearityBonus * 0.5);
      description = 'mostly-aligned';
    } else if (alignment < 0.3) {
      if (candidateIsFitting) {
        score = Math.round(geometryConfig.collinearityBonus * 0.25);
        description = 'perpendicular-fitting-ok';
      } else {
        score = geometryConfig.perpendicularPenalty;
        description = 'perpendicular-penalty';
      }
    } else {
      score = Math.round(geometryConfig.perpendicularPenalty * 0.3);
      description = 'misaligned';
    }
    return { score, alignment, description };
  }

  parseConnectionPoint(value: string): XYZ | null {
    if (!value || value === 'N/A') return null;
    try {
      const parts = value.split(',').map((s) => parseFloat(s.trim()));
      if (parts.length === 3 && parts.every((n) => !isNaN(n))) return { x: parts[0], y: parts[1], z: parts[2] };
    } catch {
      /* */
    }
    return null;
  }

  parseConnectionDirection(value: string): XYZ | null {
    if (!value || value === 'N/A') return null;
    try {
      const parts = (value as string)
        .replace(/[()]/g, '')
        .split(',')
        .map((s) => parseFloat(s.trim()));
      if (parts.length === 3 && parts.every((n) => !isNaN(n))) return { x: parts[0], y: parts[1], z: parts[2] };
    } catch {
      /* */
    }
    return null;
  }

  distance3D(a: XYZ, b: XYZ): number {
    const dx = a.x - b.x,
      dy = a.y - b.y,
      dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  dotProduct(a: XYZ, b: XYZ): number {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  areDirectionsOpposite(dir1: XYZ, dir2: XYZ): boolean {
    return this.dotProduct(dir1, dir2) < -0.7;
  }
}
