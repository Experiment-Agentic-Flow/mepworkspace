import { Injectable } from '@angular/core';
import { catchError, map, take } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AssemblyType, CalculationBaseType, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyComponent,
  LaborValues,
  LengthCountAssemblyComponent,
  LengthCountAssemblyDetail,
} from '@hcworkspace/shared/content/provider/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { LaborHelper } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { AssemblyItemSourceType, AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { FeatureFlags } from '../../utils/flags';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesContentProvider implements ContentProvider {
  providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  laborUnits: LaborUnits;
  featureAssemblyItemsEnhancements: boolean;
  featureFlagMultipleLaborColumns: boolean;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private toastService: MepToastService,
    private licenseApi: LicenseApi,
    private componentPropertyMapper: ComponentPropertyMapper,

  ) {
    this.stateService.laborUnits$.pipe(takeUntilDestroyed()).subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
    });

    this.stateService.featureAssemblyItemsEnhancements$.pipe(takeUntilDestroyed()).subscribe((featureAssemblyItemsEnhancements) => {
      this.featureAssemblyItemsEnhancements = featureAssemblyItemsEnhancements;
    });

    this.licenseApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns).pipe(take(1)).subscribe(featureFlagMultipleLabor => {
      this.featureFlagMultipleLaborColumns = featureFlagMultipleLabor;
    })

  }

  getContentDetails(assemblyId: string) {
    const assemblyDetails = this.assemblyLibrarySearchService.getAssemblyDetails(assemblyId);

    return assemblyDetails.pipe(
      map((assembly: LengthCountAssemblyDetail) => {
        const item: ContentItem = {
          assemblyType: null, // Will be calculated right after
          itemId: assembly.assemblyId ? assembly.assemblyId : assemblyId,
          itemDescription: assembly.name,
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

        let childrenCalculationTypes: CalculationBaseType[] = [];
        item.children.forEach((child) => {
          childrenCalculationTypes.push(child.assemblyItemCalculationBase);
        });

        item.assemblyType =
          childrenCalculationTypes.includes(CalculationBaseType.Count) ?
            (childrenCalculationTypes.includes(CalculationBaseType.Length) ? AssemblyType.LengthAndCount : AssemblyType.Count)
            : AssemblyType.Length;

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
          size: this.determineSize(component.componentName),
          catalogNumber: component.catalogNumber,
          quantity: component.quantity,
          materialName: component.material,
          measureType: this.featureAssemblyItemsEnhancements ? component.measureType : this.getMeasureType(component),
          priceQuantity: component.pricing?.uomQuantity,
          laborQuantity: component.labor?.uomQuantity,
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          laborValues: component.labor?.laborValues,
          catalog: this.featureAssemblyItemsEnhancements ? component.catalog : WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          assemblyItemFrequency: component.frequency,
          assemblyItemCalculationBase: component.calculationType,
        }
    )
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

    // The setting of labor is different for custom items because we have support for labor2 and labor 
    const isCustomLibrary = component.source === AssemblyItemSourceType.ContentListManager;
    return this.featureFlagMultipleLaborColumns && isCustomLibrary ? this.componentPropertyMapper.getlaborHoursFromLaborValue(laborHours, laborValues, this.laborUnits) :
      discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, this.laborUnits);
  }

  private getMeasureType(component): string {
    const measureType = component.measureType ?? component.calculationType;
    return measureType ? measureType.toLowerCase() : 'count';
  }

  getlaborHoursFromLaborValue(
    defaultLaborHours: number,
    laborValues: LaborValues,
    laborUnits: LaborUnits
  ) {
    let laborHours = defaultLaborHours;

    if (laborUnits && laborValues && Object.values(laborValues).length) {
      return laborValues[LaborHelper.getLaborUnit(laborUnits)];
    }
    return laborHours;
  }

}
