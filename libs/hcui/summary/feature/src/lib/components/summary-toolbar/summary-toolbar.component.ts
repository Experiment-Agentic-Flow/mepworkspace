import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { SelectionGroupingModel } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-summary-toolbar',
  templateUrl: './summary-toolbar.component.html',
  styleUrls: ['./summary-toolbar.component.scss']
})
export class SummaryToolbarComponent implements OnInit {
  @Input() set groupingIds(groupingIds: string[]) {
    this.itemGroupingIds = groupingIds;
  }
  get groupingIds() {
    return this.itemGroupingIds;
  }
  @Output() groupingIdsChange = new EventEmitter<string[]>();

  itemGroupingsList: SelectionGroupingModel[] = [];
  itemGroupingIds: string[] = [];
  itemGroupingsVisible = false;
  toolbarPopupVisible = false;
  activeToolbarPopupTarget;
  activeToolbarButton;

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
    this.itemGroupingsList.sort((a, b) => (a.name > b.name ? 1 : -1));
  }

  onItemGroupingsClick() {
    this.itemGroupingsVisible = true;
  }

  onItemGroupingsChanged() {
    //!!!
    console.log('summary-toolbar.component > onItemGroupingsChanged');
    console.dir(this.itemGroupingIds);

    this.groupingIdsChange.emit(this.itemGroupingIds);
  }

  onItemGroupingsHidden() {
    this.itemGroupingsVisible = false;
  }

  onToolbarButtonClicked = (_, toolbarButtonKey) => {
    this.activeToolbarButton = toolbarButtonKey;
    this.activeToolbarPopupTarget = '#' + toolbarButtonKey;
    this.toolbarPopupVisible = !this.toolbarPopupVisible;
  };

  onShown(event) {
    setTimeout(_ => event.component.repaint()); // Immediately redraw popup in order to resize to contents
  }

  onContentReady(e) {
    // Unable to remove padding without use of ng-deep so having to force it here to keep change local to component
    const contentElement = e.component.content();
    e.component['_$content'][0].style.padding = contentElement.style.padding = '0';
  }
}
