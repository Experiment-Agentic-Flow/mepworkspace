import { Component, OnInit } from '@angular/core';
import { AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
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
      const assemblyItem: AssemblyItem = {
        id: item.data.id,
        itemDescription: item.data.longDescription,
        size: item.data.size,
        base: item.data.measureType,
        quantity: 1,
        price: item.data.usPrice ?? 0,
        labor: item.data.trimbleLabor ?? 0,
        priceLaborUnit: item.data.pricePerUnit || 1,
      };
      const metadata: Map<string, any> = new Map();
      metadata.set('itemDescription', assemblyItem.itemDescription);
      metadata.set('size', assemblyItem.size);
      metadata.set('base', assemblyItem.base);
      metadata.set('quantity', assemblyItem.quantity);
      metadata.set('price', assemblyItem.price);
      metadata.set('labor', assemblyItem.labor);
      metadata.set('priceLaborUnit', assemblyItem.priceLaborUnit);

      this.assembliesFacade.addAssemblyItem(assemblyItem, metadata);
    });
  }
}
