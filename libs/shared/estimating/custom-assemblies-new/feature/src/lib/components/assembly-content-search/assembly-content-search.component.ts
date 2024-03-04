import { Component, OnInit } from '@angular/core';
import { ContentSearchOptions, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AssemblyItemUi, CalculationBaseType, TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-assembly-content-search',
  templateUrl: './assembly-content-search.component.html',
  styleUrls: ['./assembly-content-search.component.scss'],
  standalone: true,
  imports: [
    TranslocoDirective,
    AngularSvgIconModule,
    DxToolbarModule,
    SharedContentUnifiedSearchFeatureModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class AssemblyContentSearchComponent implements OnInit {
  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade
  ) {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonText'
    );
    this.contentSearchOptions.actions.addSearchItem.isTooltipVisible = true;
    this.contentSearchOptions.actions.addSearchItem.tooltipDisabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonDisabledTooltip'
    );
    this.contentSearchOptions.actions.addSearchItem.tooltipEnabledText = this.translocoService.translateObject(
      'assemblies.assembliesContentSearch.addButtonTooltip'
    );
  }

  ngOnInit() {
    this.stateService.contentProviders$.pipe(take(1)).subscribe((contentProviders) => {
      this.contentSearchOptions.providers = contentProviders.map((p) => p.contentSearchConfig);
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((item: any) => {
      let itemData0 = item.data[0];

      let priceUnit = 1;
      if (itemData0.priceQuantity) {
          priceUnit = itemData0.priceQuantity;
      } else if (itemData0.laborQuantity) {
          priceUnit = itemData0.laborQuantity;
      }
      let laborUnit = 1;
      if (itemData0.laborQuantity) {
          laborUnit = itemData0.laborQuantity;
      } else if (itemData0.priceQuantity) {
          laborUnit = itemData0.priceQuantity;
      }
      // const topazItem: TopazItem = {
      //   id: itemData0.id,
      //   itemDescription: itemData0.itemDescription,
      //   size: itemData0.size,
      //   price: itemData0.unitPrice ?? 0,
      //   labor: itemData0.laborHours ?? 0,
      //   priceUnit,
      //   laborUnit,
      //   measureType: itemData0.measureType,
      //   hasMateria3DImage: itemData0.modelSources?.find((cont) => cont === 'materia') !== undefined,
      // };

      // this.assembliesFacade.addTopazItem([topazItem]);

      // const assemblyItem : AssemblyItem = {
      //   id: Guid.create().toString(),
      //   sourceId: topazItem.id,
      //   quantity: 0,
      //   calculationBase: CalculationBaseType.Count,
      //   source: 'topaz',
      //   size: topazItem.size,
      //   frequency: 0
      // };
      // this.assembliesFacade.addAssemblyItem(assemblyItem);
    });
  }
}
