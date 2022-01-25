import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { DrawingListModel } from '@hcworkspace/shared/drawings/feature';
import { NgSelectComponent } from '@ng-select/ng-select';
import { StateService } from '../../application-services/state.service';
import { Drawing } from 'libs/shared/drawings/data-access/src/lib/models/drawing-model';
import { ScaleType } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss']
})

export class DrawingTabComponent {
  @ViewChild(NgSelectComponent) drawingsSelect: NgSelectComponent;
  @Input() drawingsAndScales: Drawing[];
  @Input() isDisabled = false;
  @Input() selectedDrawing: any;
  @Input() isMultiPageRunPanelOpen: boolean;
  @Output() drawingSearchChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() deleteDrawing: EventEmitter<DrawingListModel> = new EventEmitter<DrawingListModel>();
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  drawingSearchText;
  enableDetachedWindows$ = this.stateService.enableDetachedWindows$;

  constructor(private stateService: StateService,
    private translocoService: TranslocoService,
    private toastService: ToastService) { }

  onDeleteClicked(item, $event) {
    const drawing: DrawingListModel = item;
    this.deleteDrawing.emit(drawing);
    $event.stopPropagation();
  }

  onSelectedDrawingChanged(newSelection) {
    // Note sometimes this method runs more than once for any drawing selection. This is because after emitting the selection action
    // we close the dropdown and clear any search text, which causes the drawing list to be reprocessed and triggers this change method again

    // And because it's possible for a user to filter the list to where the currently selected drawing is removed from the list
    // we should always check if the newly selected drawing is in the current filtered list before we emit the selection action
    if (this.drawingsAndScales.some(drawing => drawing.id === newSelection.id)) {
      this.selectedDrawingChanged.emit(newSelection);
    }
  }

  handleDrawingSearch(searchText) {
    this.drawingSearchText = searchText;
    this.drawingSearchChanged.emit(searchText);
  }

  clearDrawingSearch() {
    this.drawingSearchText = "";
    this.drawingSearchChanged.emit("");
  }

  onCloseDrawingSelect() {
    setTimeout(() => { //  Delay to get isMultiPageRunPanelOpen when click on cancel of MultiPageRunPanel
      if (this.isMultiPageRunPanelOpen && this.selectedDrawing?.scale?.scaleType === ScaleType.NoScale) {
        this.showIsometricWarningToast();
      } else {
        this.drawingsSelect.close();
      }
    }, 500);
    
    if (this.drawingSearchText !== "") {
      this.clearDrawingSearch();
    }
  }

  showIsometricWarningToast() {
    this.toastService.warning(this.translocoService.translate('drawingsFeature.graphicalTakeoff.isometricMultiPageWarningToast'));
    this.drawingsSelect.open();
  }

  openDrawingSelector() {
    if (!this.isDisabled) {
      this.drawingsSelect.open();
    }
  }

  closeDrawingSelector() {
    if (!this.isDisabled) {
      this.drawingsSelect.close();
    }
  }
}
