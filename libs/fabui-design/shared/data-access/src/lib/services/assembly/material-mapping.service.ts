import { Injectable } from '@angular/core';
import { DomainType } from '../../models/assembly.model';
import type { PartType } from '../../models/assembly.model';
import {
  CORSA_ALL_MATERIAL_ENTRIES,
  CORSA_DUCT_MATERIALS,
  CORSA_PIPE_MATERIALS,
  type CorsaMaterialEntry,
} from './material-mapping.data';

/**
 * Maps raw Revit / viewer material strings to Corsa standard abbreviations.
 */
@Injectable({ providedIn: 'root' })
export class MaterialMappingService {
  /** Full table for filters, dropdowns, and tests */
  readonly entries = CORSA_ALL_MATERIAL_ENTRIES;

  /**
   * Resolve Corsa abbreviation from raw material text and domain.
   * Hanger parts always map to "Hanger" per product rules.
   */
  mapToCorsaAbbreviation(
    rawMaterial: string | undefined,
    domain: DomainType,
    partType: PartType
  ): string | null {
    if (partType === 'hanger') {
      return 'Hanger';
    }
    if (!rawMaterial?.trim()) {
      return null;
    }

    const normalized = rawMaterial.toLowerCase().trim();
    const pool = this.entriesForDomain(domain);

    for (const entry of pool) {
      for (const kw of entry.matchKeywords) {
        if (normalized.includes(kw) || kw.includes(normalized)) {
          return entry.corsaAbbreviation;
        }
      }
    }

    // Parent name substring match
    for (const entry of pool) {
      const parent = entry.parentMaterial.toLowerCase();
      if (normalized.includes(parent) || parent.includes(normalized)) {
        return entry.corsaAbbreviation;
      }
    }

    return null;
  }

  private entriesForDomain(domain: DomainType): readonly CorsaMaterialEntry[] {
    if (domain === DomainType.Duct) {
      return CORSA_DUCT_MATERIALS;
    }
    if (domain === DomainType.Pipe) {
      return CORSA_PIPE_MATERIALS;
    }
    return CORSA_ALL_MATERIAL_ENTRIES;
  }
}
