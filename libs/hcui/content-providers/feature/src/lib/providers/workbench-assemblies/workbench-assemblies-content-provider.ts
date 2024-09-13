import { Injectable } from '@angular/core';
import { catchError, filter, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import {
  AssemblyType,
  CalculationBaseType,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import {
  AssemblyComponent,
  AssemblyItemSourceType,
  LengthCountAssemblyComponent,
} from '@hcworkspace/shared/content/provider/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FeatureFlags } from '../../utils/flags';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesContentProvider implements ContentProvider {
  providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  laborUnits: LaborUnits;
  featureFlagMultipleLaborColumns: boolean;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private toastService: MepToastService,
    private featureFlagsApi: FeatureFlagsApi,
    private laborHelperService: LaborHelperService,
    private trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService,
    private trimbleContentExplorerApi: TrimbleContentExplorerApi
  ) {
    this.stateService.laborUnits$.pipe(takeUntilDestroyed()).subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
    });

    this.featureFlagsApi
      .getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns)
      .pipe(takeUntilDestroyed())
      .subscribe((featureFlagMultipleLabor) => {
        this.featureFlagMultipleLaborColumns = featureFlagMultipleLabor;
      });
  }

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const assemblyDetails$ = this.assemblyLibrarySearchService.getAssemblyDetails(assemblyId);

    return assemblyDetails$.pipe(
      withLatestFrom(this.featureFlagsApi.featureTopazUserPricing$),
      switchMap(([assembly, featureTopazUserPricing]) => {
        const item: ContentItem = {
          assemblyType: null, // Will be calculated right after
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

        let childrenCalculationTypes: CalculationBaseType[] = [];
        item.children.forEach((child) => {
          childrenCalculationTypes.push(child.assemblyItemCalculationBase);
        });

        item.assemblyType = childrenCalculationTypes.includes(CalculationBaseType.Count)
          ? childrenCalculationTypes.includes(CalculationBaseType.Length)
            ? AssemblyType.LengthAndCount
            : AssemblyType.Count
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

        return featureTopazUserPricing
          ? this.setChildrenCustomProperties(item.children).then((updatedChildren) => {
            return {
              ...item,
              children: updatedChildren,
            };
          })
          : Promise.resolve(item);
      }),
      catchError((error) => {
        this.toastService.error('', 'toastError', 5000, [
          this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
        ]);
        return throwError(error);
      })
    );
  }

  private setChildrenCustomProperties(children: ContentItem[]): Promise<ContentItem[]> {

    const childrenIds = children.map((item) => item.itemId);
    this.trimbleContentExplorerApi.getExtendedData(childrenIds);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerApi.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {

          const contentItemsWithExtendedDataMap = new Map(extendedData.map((item) => [item.sourceIdentifier, item]));

          const data: ContentItem[] = children.map((item) => {
            const contentItemWithExtendedData = contentItemsWithExtendedDataMap.get(item.itemId);
            const extendedDiscoveryItem = this.trimbleContentExplorerHelperService.calculateCustomProperties(
              item as unknown as DiscoveryItem,
              contentItemWithExtendedData
            );
            const itemResult: ContentItem = this.trimbleContentExplorerHelperService.configureContentItem(
              item,
              extendedDiscoveryItem,
              this.laborUnits
            );
            return itemResult;
          });
          return resolve(data);
        });
    });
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
          measureType: component.measureType,
          priceQuantity: component.pricing?.uomQuantity,
          laborQuantity: component.labor?.uomQuantity,
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          laborValues: component.labor?.laborValues,
          catalog: component.catalog,
          assemblyItemFrequency: component.frequency,
          assemblyItemCalculationBase: component.calculationType,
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

    // The setting of labor is different for custom items because we have support for labor2 and labor3
    const isCustomLibrary = component.source === AssemblyItemSourceType.ContentListManager;
    return this.featureFlagMultipleLaborColumns && isCustomLibrary
      ? this.laborHelperService.getCustomItemLaborValueFromLaborValues(laborHours, laborValues, this.laborUnits)
      : discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, this.laborUnits);
  }
}
