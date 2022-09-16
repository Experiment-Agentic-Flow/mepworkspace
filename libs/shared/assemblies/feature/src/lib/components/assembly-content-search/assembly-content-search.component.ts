import { Component, EventEmitter, OnInit, Output } from '@angular/core';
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
  @Output() rowInserted = new EventEmitter<boolean>();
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
        //The real id is returned by nmp creator after add
        //TODO: should discuss after nmp update what do we have to put in the id when we create an assemblyItem
        //null ? new guid ? should have an other model without id and create the model with id after add ?
        id: item.data.id,
        topazId: item.data.id,
        itemDescription: item.data.itemDescription,
        size: item.data.size,
        base: item.data.measureType,
        quantity: 1,
        price: item.data.unitPrice ?? 0,
        labor: item.data.laborHours ?? 0,
        priceLaborUnit: item.data.priceLaborUnit || 1,
      };

      this.assembliesFacade.addAssemblyItem(assemblyItem);
      this.rowInserted.emit(true);
    });
  }
}
