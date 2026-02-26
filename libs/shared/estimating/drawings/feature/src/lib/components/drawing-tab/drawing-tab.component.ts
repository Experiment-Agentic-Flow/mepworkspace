import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { OutsideClickService } from '@hcworkspace/shared/utilities/outside-click';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss'],
  standalone: false,
})
export class DrawingTabComponent implements OnDestroy {
  @ViewChild('toggleButton') toggleButton: ElementRef;
  @ViewChild('dropdownContent') dropdownContent: ElementRef;
  @ViewChild(CdkVirtualScrollViewport, { static: false }) cdkVirtualScrollViewport: CdkVirtualScrollViewport;

  @Input() isDisabled = false;
  @Input() selectedDrawing: Drawing;
  @Input() isMultiPageRunPanelOpen: boolean;
  @Input() detachedMode: boolean = false;
  @Output() selectedDrawingChanged = new EventEmitter<Drawing>();

  drawingSearchText$ = this.drawingsFacade.drawingsListFilterText$;
  currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;
  activeDrawingsFilesAndFolders$ = this.drawingsFacade.activeDrawingsFilesAndFolders$;
  currentFilteredDrawingsWithScale$ = combineLatest([
    this.drawingsFacade.currentActiveDrawings$,
    this.drawingsFacade.drawingsListFilterText$,
  ]).pipe(
    map(([currentActiveDrawings, drawingsListFilterText]) => {
      if (!drawingsListFilterText) {
        return currentActiveDrawings;
      }
      const searchText = drawingsListFilterText.toLowerCase().trim();
      return currentActiveDrawings.filter((drawing) => {
        // Search in individual properties
        if (
          drawing.name.toLowerCase().includes(searchText) ||
          (drawing.numberText && drawing.numberText.toLowerCase().includes(searchText))
        ) {
          return true;
        }

        // Searching with the pattern "{numberText} - {name}"
        if (searchText.includes('-')) {
          const parts = searchText.split('-').map((part) => part.trim());

          if (parts.length >= 2 && drawing.numberText) {
            const numberPart = parts[0];
            const namePart = parts.slice(1).join('-');

            if (
              drawing.numberText.toLowerCase().includes(numberPart) &&
              drawing.name.toLowerCase().includes(namePart)
            ) {
              return true;
            }
          }
        }

        return false;
      });
    })
  );

  isDropdownOpen = false;
  private hideOnOutsideClickListener: { remove: () => void };

  constructor(
    private drawingsFacade: DrawingsFacade,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private outsideClickService: OutsideClickService,
    private router: Router,
    private projectsApi: ProjectsApi
  ) {
    this.projectsApi.getFilesAndFolders();
    this.drawingsFacade.currentActiveDrawings$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.scrollToActiveDrawing();
    });
  }

  ngOnDestroy() {
    this.hideOnOutsideClickListener?.remove();
  }

  toggleMenu() {
    if (this.isDropdownOpen) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  }

  private openMenu() {
    this.isDropdownOpen = true;
    this.hideOnOutsideClickListener = this.outsideClickService.listenToOutsideClick(
      //dropdownContent is not available and needs to be fetched later
      () => <HTMLElement>this.dropdownContent?.nativeElement,
      () => {
        this.closeMenu();
      }
    );

    this.scrollToActiveDrawing();
  }

  private closeMenu() {
    this.isDropdownOpen = false;
    this.hideOnOutsideClickListener?.remove();
    this.onCloseDrawingSelect();
  }

  onSelectedDrawingChanged(newSelection: Drawing) {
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

  private scrollToActiveDrawing() {
    setTimeout(() => {
      if (!this.cdkVirtualScrollViewport) {
        return;
      }

      this.currentFilteredDrawingsWithScale$.pipe(take(1)).subscribe((filteredDrawings) => {
        const index = filteredDrawings.findIndex((d) => this.selectedDrawing?.id === d.id);

        if (index > -1) {
          this.cdkVirtualScrollViewport.scrollToIndex(index, 'smooth');
        }
      });
    });
  }
}
