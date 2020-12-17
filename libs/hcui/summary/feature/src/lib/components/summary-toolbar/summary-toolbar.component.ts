import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { SelectionGroupingModel } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-summary-toolbar',
  templateUrl: './summary-toolbar.component.html',
  styleUrls: ['./summary-toolbar.component.scss']
})
export class SummaryToolbarComponent implements OnInit {
  itemGroupingsList: SelectionGroupingModel[] = [];
  itemGroupingIds: string[] = [];
  itemGroupingsVisible = false;
  toolbarPopupVisible = false;
  activeToolbarTarget;
  notifications = [
    { heading: 'Pricing Update', message: '2 items have an updated price', type: 'info' }, 
    { heading: 'Missing Labour', message: '1 item is missing labour', type: 'warning'}
  ]

  constructor(private translocoService: TranslocoService) { }

  ngOnInit() {
    this.itemGroupingsList = [
      { id: 'drawing', name: this.translocoService.translate('newSummary.grouping.drawing') },
      { id: 'itemType', name: this.translocoService.translate('newSummary.grouping.itemType') },
      { id: 'manufacturer', name: this.translocoService.translate('newSummary.grouping.manufacturer') },
      { id: 'material', name: this.translocoService.translate('newSummary.grouping.material') },
      { id: 'vendor', name: this.translocoService.translate('newSummary.grouping.vendor') },
      { id: 'system', name: this.translocoService.translate('newSummary.grouping.system') }
    ];
    this.itemGroupingsList.sort((a, b) => (a.name > b.name) ? 1 : -1);
  }

  onItemGroupingsClick() {
    this.itemGroupingsVisible = true;
  }

  onItemGroupingsChanged() {
  }

  onItemGroupingsHidden() {
    this.itemGroupingsVisible = false;
  }

  onToolbarButtonClicked(toolbarItemClickEvent) {
    this.activeToolbarTarget = toolbarItemClickEvent.target;
    this.toolbarPopupVisible = !this.toolbarPopupVisible;
  }
}
