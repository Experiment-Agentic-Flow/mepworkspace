import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import {
  AssemblyComponent,
  AssemblyItemSourceType,
  LengthCountAssemblyComponent,
} from '@hcworkspace/shared/content/provider/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/util';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesContentProvider implements ContentProvider {
  providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  laborUnits: LaborUnits;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi,
    private toastService: MepToastService,
    private laborHelperService: LaborHelperService
  ) {
    this.estimatesApi.laborUnits$.pipe(takeUntilDestroyed()).subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
    });
  }

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const assemblyDetails$ = this.assemblyLibrarySearchService.getAssemblyDetails(assemblyId);
    return this.processAssemblyDetails(assemblyDetails$, assemblyId);
  }

  getAssemblySeededDetails(assemblyId: string): Observable<ContentItem> {
    const assemblyDetails$ = this.assemblyLibrarySearchService.getAssemblySeededDetails(assemblyId);
    return this.processAssemblyDetails(assemblyDetails$, assemblyId);
  }

  private processAssemblyDetails(assemblyDetails$: Observable<any>, assemblyId: string): Observable<ContentItem> {
    return assemblyDetails$.pipe(
      map((assembly) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType,
          assemblyCategory: assembly.assemblyCategory ?? AssemblyCategory.Assembly, // Default to Assembly if not specified
          itemId: assembly.assemblyId ? assembly.assemblyId : assemblyId,
          itemDescription: assembly.name,
          catalogNumber: undefined,
          children: this.mapSplitPriceLaborAssemblyComponentToContentItem(
            assembly.components ? assembly.components : assembly.items
          ),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceQuantity: 0,
          laborQuantity: 0,
          size: undefined,
          unitPrice: undefined,
          catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          itemProps: {
            itemType: 'Assembly',
          },
        };

        if (item.children.length > 0) {
          item.assemblyType = this.determineAssemblyTypeFromChildren(item.children);
        }

        switch (item.assemblyType) {
          case AssemblyType.Count: {
            item.measureType = ItemMeasureType.Count;
            break;
          }
          case AssemblyType.LengthAndCount:
          case AssemblyType.Length: {
            item.measureType = ItemMeasureType.Length;
            break;
          }
        }

        return item;
      }),
      catchError((error) => {
        this.toastService.error('', 'toastError', 5000, [
          this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
        ]);
        return throwError(error);
      })
    );
  }

  private mapSplitPriceLaborAssemblyComponentToContentItem(
    // TODO HON-27770 - Refactor data model to clarify what fields are actually available
    assemblyComponents: AssemblyComponent[] | LengthCountAssemblyComponent[]
  ): ContentItem[] {
    const mappedItems = assemblyComponents.map(
      (component) =>
        <ContentItem>{
          itemId: component.componentId,
          itemDescription: component.productName,
          itemType: component.productClass,
          manufacturerName: component.manufacturerName,
          installationType: component.installationType,
          material: component.material,
          color: component.color,
          finish: component.finish,
          size: this.determineSize(component.componentName),
          catalogNumber: component.catalogNumber,
          quantity: component.quantity,
          materialName: component.material,
          measureType: component.measureType,
          priceQuantity: component.pricing?.uomQuantity,
          laborQuantity: component.labor?.uomQuantity,
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          laborValues: component.labor?.laborValues,
          catalog: component.catalog,
          assemblyItemFrequency: component.frequency,
          assemblyItemCalculationBase: component.calculationType,
          itemProps: {
            isQuotedItem: component.isQuotedItem,
          },
        }
    );
    return mappedItems;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' && componentName !== 'Not Specified' ? componentName : 'No Size';
  }

  private setUnitPrice(component) {
    let unitPrice = 0;
    if (component.traser?.column3Price) {
      unitPrice = component.traser.column3Price;
    }
    if (component.pricing?.list) {
      unitPrice = component.pricing.list;
    }
    return unitPrice;
  }

  private setLaborHours(component) {
    let laborValues = component.labor?.laborValues;
    let laborHours = 0;

    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (component.labor?.value) {
      laborHours = component.labor.value;
    }

    // The setting of labor is different for custom items because we have support for labor2 and labor3
    const isCustomLibrary = component.source === AssemblyItemSourceType.ContentListManager;
    return isCustomLibrary
      ? this.laborHelperService.getCustomItemLaborValueFromLaborValues(laborHours, laborValues, this.laborUnits)
      : discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, this.laborUnits);
  }

  private determineAssemblyTypeFromChildren(children: ContentItem[]): AssemblyType {
    // Extract calculation types from children
    const childrenCalculationTypes: CalculationBaseType[] = children.map((child) => child.assemblyItemCalculationBase);

    // Check for presence of Count and Length calculation types
    const hasCount = childrenCalculationTypes.includes(CalculationBaseType.Count);
    const hasLength = childrenCalculationTypes.includes(CalculationBaseType.Length);

    // Determine assembly type based on calculation types
    if (hasCount && hasLength) {
      return AssemblyType.LengthAndCount;
    } else if (hasCount) {
      return AssemblyType.Count;
    } else {
      return AssemblyType.Length;
    }
  }
}
