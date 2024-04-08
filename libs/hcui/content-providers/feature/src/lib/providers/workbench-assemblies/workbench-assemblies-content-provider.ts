import { Injectable } from '@angular/core';
import { catchError, map, takeWhile } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AssemblyType, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyComponent,
  LengthCountAssemblyComponent,
  LengthCountAssemblyDetail,
} from '@hcworkspace/shared/content/provider/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { AssemblyLibrarySearchServiceNew } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesContentProvider implements ContentProvider {
  providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  laborUnits: LaborUnits;
  featureDevTrimbleCreatorReplacement: boolean = false;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private assemblyLibrarySearchServiceNew: AssemblyLibrarySearchServiceNew,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private toastService: MepToastService,
    private licenseFacade: LicenseFacade,
  ) {
    this.stateService.laborUnits$.pipe(takeUntilDestroyed()).subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
    });
    this.licenseFacade.featureDevTrimbleCreatorReplacement$.subscribe((featureFlag) => {
      this.featureDevTrimbleCreatorReplacement = featureFlag;
    });
  }

  getContentDetails(assemblyId: string, assemblyName: string) {
    let assemblyDetails;
    // New Workbench Endpoint
    if (this.featureDevTrimbleCreatorReplacement) {
      assemblyDetails = this.assemblyLibrarySearchServiceNew.getAssemblyDetails(assemblyId);
    } else {
      assemblyDetails = this.assemblyLibrarySearchService.getAssemblyDetails(assemblyId);
    }
    return assemblyDetails.pipe(
      map((assembly: LengthCountAssemblyDetail) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType as AssemblyType,
          itemId: assembly.assemblyId ? assembly.assemblyId : assemblyId,
          itemDescription: assembly.name ? assembly.name : assemblyName,
          catalogNumber: undefined,
          children: this.mapSplitPriceLaborAssemblyComponentToContentItem(assembly.components ? assembly.components : assembly.items),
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

        // New Workbench Endpoint - determine assembly type based on items children
        if (this.featureDevTrimbleCreatorReplacement) {
          let itemMeasureTypes: ItemMeasureType[] = [];
          item.children.forEach((child) => {
            itemMeasureTypes.push(child.measureType);
          });
          item.assemblyType =
            itemMeasureTypes.includes(ItemMeasureType.Count) ?
              (itemMeasureTypes.includes(ItemMeasureType.Length) ? AssemblyType.LengthAndCount : AssemblyType.Count)
              : AssemblyType.Length;
        } else {
          const assemblyType =
            (item.assemblyType as string) === 'Count'
              ? AssemblyType.Count
              : (item.assemblyType as string) === 'Length'
              ? AssemblyType.Length
              : (item.assemblyType as string) === 'Length & Count'
              ? AssemblyType.LengthAndCount
              : item.assemblyType;
          item.assemblyType = assemblyType;
        }

        switch (item.assemblyType) {
          case undefined:
          case null:
          case AssemblyType.Count: {
            item.measureType = ItemMeasureType.Count;
            break;
          }
          case AssemblyType.LengthAndCount:
          case AssemblyType.Length: {
            item.measureType = ItemMeasureType.Length;
            break;
          }
          default: {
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
    assemblyComponents: AssemblyComponent[] | LengthCountAssemblyComponent[]
  ): ContentItem[] {
    const mappedItems = assemblyComponents.map(
      (component) =>
        <ContentItem>{
          itemId: component.componentId,
          itemDescription: component.productName,
          itemType: component.productClass,
          manufacturerName: component.manufacturerName,
          size: this.determineSize(component.componentName),
          catalogNumber: component.catalogNumber,
          quantity: component.quantity,
          materialName: component.material,
          measureType: this.setMeasureType(component),
          priceQuantity: component.pricing?.uomQuantity,
          laborQuantity: component.labor?.uomQuantity,
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          laborValues: component.labor?.laborValues,
          catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          assemblyItemFrequency: component.frequency,
        }
    );
    return mappedItems;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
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

    return discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, this.laborUnits);
  }

  private setMeasureType(component): string {
    const measureType = component.measureType ?? component.calculationType;
    return measureType ? measureType.toLowerCase() : 'count';
  }
}
