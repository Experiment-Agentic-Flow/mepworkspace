import { Component, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';

import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-assembly-content-search',
  templateUrl: './assembly-content-search.component.html',
  styleUrls: ['./assembly-content-search.component.scss'],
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
    options.api.events.searchItemAdded$.subscribe((item: any) => {
      const topazItem: TopazItem = {
        id: item.data.id,
        itemDescription: item.data.itemDescription,
        size: item.data.size,
        price: item.data.unitPrice ?? 0,
        labor: item.data.laborHours ?? 0,
        priceLaborUnit: item.data.priceLaborUnit || 1,
        priceUnit: item.data.priceQuantity? item.data.priceQuantity: (item.data.laborQuantity? item.data.laborQuantity:1),
        laborUnit: item.data.laborQuantity ?item.data.laborQuantity: (item.data.priceQuantity? item.data.priceQuantity: 1),
        measureType: item.data.measureType,
        hasMateria3DImage: item.data.modelSources?.find((cont) => cont === 'materia') !== undefined,
      };

      this.assembliesFacade.addTopazItem([topazItem]);
      this.assembliesFacade.addAssemblyItemIn3D(topazItem);
    });
  }
}
