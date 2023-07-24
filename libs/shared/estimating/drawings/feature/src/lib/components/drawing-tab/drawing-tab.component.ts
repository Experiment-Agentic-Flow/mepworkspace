import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NOT_SET_SCALE_ID, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DropdownUtilitiesService } from './dropdown-utilities.service';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss'],
})
export class DrawingTabComponent {
  @ViewChild('toggleButton') toggleButton: ElementRef;
  @ViewChild('dropdownContent') dropdownContent: ElementRef;

  @Input() isDisabled = false;
  @Input() selectedDrawing: Drawing;
  @Input() isMultiPageRunPanelOpen: boolean;
  @Input() detachedMode: boolean = false;
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();

  drawingSearchText$ = this.drawingsFacade.drawingsListFilterText$;
  drawingsFilesOrFolders$ = this.drawingsFacade.drawingsFilesAndFolders$;
  currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;
  drawingFilesAndFolders$ = this.drawingsFacade.drawingsFilesAndFolders$;
  currentFilteredDrawingsWithScale$ = combineLatest([
    this.drawingsFacade.currentDrawings$,
    this.drawingsFacade.allScales$,
    this.drawingsFacade.drawingsListFilterText$,
  ]).pipe(
    map(([currentDrawings, oldScales, drawingsListFilterText]) => {
      const currentDrawingsWithScales = currentDrawings.map((drawing) => {
        if (!drawing.scale && drawing.scaleId !== NOT_SET_SCALE_ID) {
          const oldScale = oldScales.find((x) => x.id === drawing.scaleId);
          return { ...drawing, scale: oldScale };
        }
        return drawing;
      });

      if (!drawingsListFilterText) {
        return currentDrawingsWithScales;
      }

      return currentDrawingsWithScales.filter((drawing) =>
        drawing.name.toLowerCase().includes(drawingsListFilterText.toLowerCase())
      );
    })
  );

  isDropdownOpen = false;
  enableOrganizeDrawings: boolean;
  private hideOnOutsideClickListener: { remove: () => void };

  constructor(
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private dropdownUtilitiesService: DropdownUtilitiesService,
    private router: Router
  ) {
    this.stateService.enableOrganizeDrawings$.pipe(take(1)).subscribe((enableState) => {
      this.enableOrganizeDrawings = enableState;
      if (enableState) {
        this.stateService.getFilesAndFolders();
      }
    });
  }

  toggleMenu() {
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      this.hideOnOutsideClickListener = this.dropdownUtilitiesService.listenToOutsideClick(
        //dropdownContent is not available and needs to be fetched later
        () => <HTMLElement>this.dropdownContent.nativeElement,
        () => {
          this.toggleMenu();
        }
      );
    } else {
      this.hideOnOutsideClickListener?.remove();
      this.onCloseDrawingSelect();
    }
  }

  onSelectedDrawingChanged(newSelection) {
    this.selectedDrawingChanged.emit(newSelection);
    this.toggleMenu();
  }

  handleDrawingSearch(searchText: string) {
    this.drawingsFacade.setDrawingsListFilterText(searchText);
  }

  clearDrawingSearch() {
    this.drawingsFacade.setDrawingsListFilterText('');
  }

  // TODO: showing iso/toaster is not the concern of this component and we should move it
  onCloseDrawingSelect() {
    setTimeout(() => {
      //  Delay to get isMultiPageRunPanelOpen when click on cancel of MultiPageRunPanel
      if (this.isMultiPageRunPanelOpen && this.selectedDrawing?.scale?.scaleType === ScaleType.NoScale) {
        this.showIsometricWarningToast();
      }
    }, 500);
  }

  showIsometricWarningToast() {
    this.toastService.warning(
      this.translocoService.translate('drawingsFeature.graphicalTakeoff.isometricMultiPageWarningToast')
    );
    this.toggleMenu();
  }

  detachWindow(drawingId: string) {
    this.toggleMenu();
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
