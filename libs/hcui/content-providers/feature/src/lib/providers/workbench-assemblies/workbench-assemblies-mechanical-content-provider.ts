import { Injectable } from '@angular/core';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of, throwError } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  AssemblyType,
  Catalog,
  ContentItem,
  ContentProvider,
  DiscriminatorIndustry,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblyComponent, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import {
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import {
  AssemblyLibrarySearchAdapter,
  AssemblyLibrarySearchService,
  AssemblyLibrarySearchServiceNew,
} from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class WorkbenchAssembliesMechanicalContentProvider implements ContentProvider {
  providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  contentSearchConfig: ContentSearchProviderConfig;
  featureDevTrimbleCreatorReplacement: boolean = false;

  constructor(
    private searchConfigFactory: WorkbenchAssembliesSearchConfigFactory,
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private assemblyLibrarySearchServiceNew: AssemblyLibrarySearchServiceNew,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private licenseFacade: LicenseFacade,
  ) {
    this.searchConfigFactory
      .getSearchConfig(DiscriminatorIndustry.Mechanical)
      .subscribe((config) => {
        this.contentSearchConfig = config;
      });
    this.licenseFacade.featureDevTrimbleCreatorReplacement$.subscribe((featureFlag) => {
      this.featureDevTrimbleCreatorReplacement = featureFlag;
    });
  }

  getContentDetails(assemblyId: string, assemblyName: string) {
    const searchAdapter = this.contentSearchConfig.searchAdapter as AssemblyLibrarySearchAdapter;
    return of(searchAdapter.cachedLengthCountSearchResults.find((assembly) => assembly.assemblyId === assemblyId)).pipe(
      switchMap((assembly) => {
        //Only take cached version if it has components, as not the full details are contained in the search results
        if (assembly?.components?.length > 0) {
          return of(cloneDeep(assembly));
        }
        // New Workbench Endpoint
        if (this.featureDevTrimbleCreatorReplacement) {
          return this.assemblyLibrarySearchServiceNew.getAssemblyDetails(assemblyId);
        } else {
          return this.assemblyLibrarySearchService.getAssemblyDetails(assemblyId);
        }
      }),
      withLatestFrom(of(true)),
      map(([assembly]) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType,
          itemId: assembly.assemblyId ? assembly.assemblyId : assemblyId, // New Workbench Endpoint
          itemDescription: assembly.name ? assembly.name : assemblyName, // New Workbench Endpoint - remove
          catalogNumber: undefined,
          children: this.mapSplitPriceLaborAssemblyComponentToContentItem(assembly.components ? assembly.components : assembly.items), // New Workbench Endpoint - remove components
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceQuantity: 0,
          laborQuantity: 0,
          size: undefined,
          unitPrice: undefined,
          catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
        };

        if (this.featureDevTrimbleCreatorReplacement) {
          let assemblyType = [];
          item.children.forEach((child) => {
            assemblyType.push(child.measureType);
          });
          if (assemblyType.includes('count')) {
            if (assemblyType.includes('length')) {
              item.assemblyType = AssemblyType.LengthAndCount;
            } else {
              item.assemblyType = AssemblyType.Count;
            }
          } else {
            item.assemblyType = AssemblyType.Length;
          }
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
          catalog: Catalog.AssemblyLibrary,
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
    let laborHours = 0;
    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (component.labor?.value) {
      laborHours = component.labor.value;
    }
    return laborHours;
  }

  private setMeasureType(component): string {
    const measureType = component.measureType ?? component.calculationType;
    return measureType ? measureType.toLowerCase() : 'count';
  }
}
