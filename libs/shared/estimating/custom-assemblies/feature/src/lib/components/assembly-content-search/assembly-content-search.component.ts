import { Component, OnInit } from '@angular/core';
import { ContentSearchOptions, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-assembly-content-search',
  templateUrl: './assembly-content-search.component.html',
  styleUrls: ['./assembly-content-search.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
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
      const topazItem: TopazItem = {
        id: item.data[0].id,
        itemDescription: item.data[0].itemDescription,
        size: item.data[0].size,
        price: item.data[0].unitPrice ?? 0,
        labor: item.data[0].laborHours ?? 0,
        priceUnit: item.data[0].priceQuantity
          ? item.data[0].priceQuantity
          : item.data[0].laborQuantity
            ? item.data[0].laborQuantity
            : 1,
        laborUnit: item.data[0].laborQuantity
          ? item.data[0].laborQuantity
          : item.data[0].priceQuantity
            ? item.data[0].priceQuantity
            : 1,
        measureType: item.data[0].measureType,
        hasMateria3DImage: item.data[0].modelSources?.find((cont) => cont === 'materia') !== undefined,
      };

      this.assembliesFacade.addTopazItem([topazItem]);
      this.assembliesFacade.addAssemblyItemIn3D(topazItem);
    });
  }
}
