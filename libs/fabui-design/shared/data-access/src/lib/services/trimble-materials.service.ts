/**
 * Trimble Materials Export Service
 * 
 * Handles export of BOM data to Trimble Materials for automated procurement workflows.
 * Integrates with Trimble Tracer for UPC code matching and three-way match in accounts payable.
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

// Export interfaces for Trimble Materials
export interface TrimbleMaterialsExportItem {
  // Identification
  partNumber: string;
  description: string;
  upcCode?: string;             // UPC (Universal Product Code) for Trimble Tracer integration
  alpriserCode?: string;        // Alpriser code for Trimble Materials integration
  
  // Material Specification
  materialSpec: string;         // Full material spec (e.g., "schedule 40 carbon steel")
  size: string;                 // Size specification (e.g., "2\"", "4\"")
  category: string;             // Item category (Pipe, Fitting, Valve, etc.)
  
  // Quantities
  quantity: number;             // Number of pieces needed
  fullLengths?: number;         // Number of full-length pieces (for pipe/duct)
  standardLength?: number;      // Standard pipe length used (e.g., 20', 21')
  totalLength?: number;         // Total length in feet
  
  // Pricing & Weight
  unitWeight?: number;          // Unit weight in lb
  totalWeight?: number;         // Total weight in lb
  estimatedUnitCost?: number;   // Estimated cost per unit
  estimatedTotalCost?: number;  // Estimated total cost
  
  // Site Organization (for delivery planning)
  phase?: string;
  area?: string;
  floor?: string;
  zone?: string;
  suite?: string;
  
  // Project Context
  projectId: string;
  projectName: string;
  workPackageId?: string;
  workPackageName?: string;
  
  // Metadata
  requestedDeliveryDate?: Date;
  notes?: string;
}

export interface TrimbleMaterialsExportRequest {
  projectId: string;
  projectName: string;
  exportDate: Date;
  requestedBy: string;
  items: TrimbleMaterialsExportItem[];
  deliveryInstructions?: string;
  poNumber?: string;            // Purchase order number
  accountingCostCode?: string;  // For three-way match in accounts payable
}

export interface TrimbleMaterialsExportResponse {
  success: boolean;
  exportId?: string;
  orderId?: string;             // Trimble Materials order ID
  estimatedTotal?: number;
  itemCount: number;
  errors?: TrimbleMaterialsExportError[];
  warnings?: TrimbleMaterialsExportError[];
  tracerMatchResults?: TracerMatchResult[];
}

export interface TrimbleMaterialsExportError {
  itemPartNumber: string;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface TracerMatchResult {
  partNumber: string;
  upcCode?: string;
  matchedProduct?: {
    productId: string;
    productName: string;
    manufacturer: string;
    distributorSku: string;
    unitPrice: number;
    availability: 'in-stock' | 'backordered' | 'discontinued';
    leadTime?: number;          // Days
  };
  matchConfidence: 'high' | 'medium' | 'low' | 'none';
}

@Injectable({ providedIn: 'root' })
export class TrimbleMaterialsService {
  
  /**
   * Export BOM items to Trimble Materials for procurement
   * 
   * This method:
   * 1. Validates export data (UPC/Alpriser codes, quantities)
   * 2. Matches items with Trimble Tracer catalog
   * 3. Checks availability and pricing
   * 4. Creates purchase order in Trimble Materials
   * 5. Returns order confirmation with three-way match data
   * 
   * @param request Export request with BOM items
   * @returns Observable with export response
   */
  exportToTrimbleMaterials(request: TrimbleMaterialsExportRequest): Observable<TrimbleMaterialsExportResponse> {
    // TODO: Implement actual API call to Trimble Materials
    // For now, return mock response to demonstrate structure
    
    console.log('📦 Exporting to Trimble Materials:', {
      project: request.projectName,
      itemCount: request.items.length,
      requestedBy: request.requestedBy,
    });
    
    // Validate items
    const validation = this.validateExportItems(request.items);
    
    if (!validation.isValid) {
      return of({
        success: false,
        itemCount: request.items.length,
        errors: validation.errors,
        warnings: validation.warnings,
      });
    }
    
    // Mock successful export
    const response: TrimbleMaterialsExportResponse = {
      success: true,
      exportId: `EXP-${Date.now()}`,
      orderId: `ORD-${Date.now()}`,
      estimatedTotal: request.items.reduce((sum, item) => sum + (item.estimatedTotalCost || 0), 0),
      itemCount: request.items.length,
      warnings: validation.warnings,
      tracerMatchResults: this.mockTracerMatching(request.items),
    };
    
    console.log('✅ Export successful:', response);
    
    return of(response);
  }
  
  /**
   * Validate export items for required fields and data quality
   */
  private validateExportItems(items: TrimbleMaterialsExportItem[]): {
    isValid: boolean;
    errors: TrimbleMaterialsExportError[];
    warnings: TrimbleMaterialsExportError[];
  } {
    const errors: TrimbleMaterialsExportError[] = [];
    const warnings: TrimbleMaterialsExportError[] = [];
    
    items.forEach(item => {
      // Check for required fields
      if (!item.partNumber) {
        errors.push({
          itemPartNumber: item.partNumber || 'Unknown',
          field: 'partNumber',
          message: 'Part number is required',
          severity: 'error',
        });
      }
      
      if (!item.quantity || item.quantity <= 0) {
        errors.push({
          itemPartNumber: item.partNumber,
          field: 'quantity',
          message: 'Valid quantity is required',
          severity: 'error',
        });
      }
      
      // Warn if no UPC or Alpriser code (reduces automation capability)
      if (!item.upcCode && !item.alpriserCode) {
        warnings.push({
          itemPartNumber: item.partNumber,
          field: 'upcCode/alpriserCode',
          message: 'Missing UPC/Alpriser code - manual catalog matching may be required',
          severity: 'warning',
        });
      }
      
      // Warn if no material specification
      if (!item.materialSpec) {
        warnings.push({
          itemPartNumber: item.partNumber,
          field: 'materialSpec',
          message: 'Missing material specification - may affect procurement accuracy',
          severity: 'warning',
        });
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
  
  /**
   * Mock Trimble Tracer product matching
   * In production, this would call the actual Tracer API
   */
  private mockTracerMatching(items: TrimbleMaterialsExportItem[]): TracerMatchResult[] {
    return items.map(item => ({
      partNumber: item.partNumber,
      upcCode: item.upcCode,
      matchedProduct: item.upcCode || item.alpriserCode ? {
        productId: `PROD-${Math.random().toString(36).substring(7)}`,
        productName: item.description,
        manufacturer: this.inferManufacturer(item.materialSpec),
        distributorSku: `SKU-${Math.random().toString(36).substring(7)}`,
        unitPrice: item.estimatedUnitCost || this.estimatePrice(item),
        availability: 'in-stock' as const,
        leadTime: Math.floor(Math.random() * 14) + 1, // 1-14 days
      } : undefined,
      matchConfidence: this.calculateMatchConfidence(item),
    }));
  }
  
  /**
   * Infer manufacturer from material specification
   */
  private inferManufacturer(materialSpec: string): string {
    const spec = materialSpec?.toLowerCase() || '';
    
    if (spec.includes('schedule 40') || spec.includes('carbon steel')) {
      return 'Various Manufacturers';
    }
    if (spec.includes('copper') || spec.includes('type l')) {
      return 'Mueller Industries';
    }
    if (spec.includes('pvc') || spec.includes('cpvc')) {
      return 'Charlotte Pipe';
    }
    
    return 'TBD';
  }
  
  /**
   * Estimate price based on item characteristics
   * In production, this would use historical pricing data or supplier quotes
   */
  private estimatePrice(item: TrimbleMaterialsExportItem): number {
    const basePrice = 10; // Base price per item
    const sizeMultiplier = this.getSizeMultiplier(item.size);
    const categoryMultiplier = this.getCategoryMultiplier(item.category);
    
    return Math.round(basePrice * sizeMultiplier * categoryMultiplier * 100) / 100;
  }
  
  private getSizeMultiplier(size: string): number {
    if (!size) return 1;
    const sizeNum = parseInt(size);
    if (isNaN(sizeNum)) return 1;
    return 1 + (sizeNum * 0.1); // Larger sizes cost more
  }
  
  private getCategoryMultiplier(category: string): number {
    const multipliers: Record<string, number> = {
      'Pipe': 1.0,
      'Fitting': 1.5,
      'Valve': 3.0,
      'Flange': 2.0,
      'Equipment': 5.0,
    };
    return multipliers[category] || 1.0;
  }
  
  /**
   * Calculate match confidence based on available product codes
   */
  private calculateMatchConfidence(item: TrimbleMaterialsExportItem): 'high' | 'medium' | 'low' | 'none' {
    if (item.upcCode && item.alpriserCode) return 'high';
    if (item.upcCode || item.alpriserCode) return 'medium';
    if (item.materialSpec && item.size) return 'low';
    return 'none';
  }
  
  /**
   * Check item availability in Trimble Materials
   */
  checkAvailability(upcCodes: string[]): Observable<Record<string, { available: boolean; quantity: number; leadTime?: number }>> {
    // TODO: Implement actual availability check via Trimble Materials API
    console.log('🔍 Checking availability for', upcCodes.length, 'items');
    
    const result: Record<string, { available: boolean; quantity: number; leadTime?: number }> = {};
    upcCodes.forEach(upc => {
      result[upc] = {
        available: Math.random() > 0.2, // 80% availability rate
        quantity: Math.floor(Math.random() * 1000) + 100,
        leadTime: Math.random() > 0.5 ? undefined : Math.floor(Math.random() * 14) + 1,
      };
    });
    
    return of(result);
  }
}
