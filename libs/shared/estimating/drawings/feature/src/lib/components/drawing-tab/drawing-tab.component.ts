import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { NgSelectComponent } from '@ng-select/ng-select';
import { StateService } from '../../application-services/state.service';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Router } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss'],
})
export class DrawingTabComponent {
  @ViewChild(NgSelectComponent) drawingsSelect: NgSelectComponent;
  @Input() drawingsAndScales: Drawing[];
  @Input() isDisabled = false;
  @Input() selectedDrawing: any;
  @Input() isMultiPageRunPanelOpen: boolean;
  @Input() detachedMode: boolean = false;
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  drawingSearchText$ = this.drawingsFacade.drawingsListFilterText$;
  enableDetachedWindows$ = this.stateService.enableDetachedWindows$;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private router: Router
  ) {}

  onSelectedDrawingChanged(newSelection) {
    // Note sometimes this method runs more than once for any drawing selection. This is because after emitting the selection action
    // we close the dropdown and clear any search text, which causes the drawing list to be reprocessed and triggers this change method again

    // And because it's possible for a user to filter the list to where the currently selected drawing is removed from the list
    // we should always check if the newly selected drawing is in the current filtered list before we emit the selection action
    if (this.drawingsAndScales.some((drawing) => drawing.id === newSelection.id)) {
      this.selectedDrawingChanged.emit(newSelection);
    }
  }

  handleDrawingSearch(searchText: string) {
    this.drawingsFacade.setDrawingsListFilterText(searchText);
  }

  clearDrawingSearch() {
    this.drawingsFacade.setDrawingsListFilterText('');
  }

  onCloseDrawingSelect() {
    setTimeout(() => {
      //  Delay to get isMultiPageRunPanelOpen when click on cancel of MultiPageRunPanel
      if (this.isMultiPageRunPanelOpen && this.selectedDrawing?.scale?.scaleType === ScaleType.NoScale) {
        this.showIsometricWarningToast();
      } else {
        this.drawingsSelect.close();
      }
    }, 500);

    this.drawingsSelect.blur();
  }

  showIsometricWarningToast() {
    this.toastService.warning(
      this.translocoService.translate('drawingsFeature.graphicalTakeoff.isometricMultiPageWarningToast')
    );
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

  detachWindow(drawingId: string) {
    this.drawingsSelect.close();
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/drawing-viewer'], {
        queryParams: {
          drawingId,
        },
      })
    );

    const detachedWindow = window.open(url, '_blank');
    detachedWindow['stateOptions'] = { isDetached: true, activeDrawingId: drawingId };
  }
}
