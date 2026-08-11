import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, map, Subject, take, takeUntil, withLatestFrom } from 'rxjs';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
  providers: [SavedOverlaysService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SavedOverlaysComponent implements OnChanges, OnDestroy {
  @Input() overlaysForDrawing: DrawingOverlay[];
  @Output() selectedItemChanged = new EventEmitter<DrawingOverlay>();
  @Output() compareDrawingClicked = new EventEmitter();
  @Output() showOverlayClicked = new EventEmitter<{ show: boolean; overlayId: string }>();
  @Output() realignDrawingsClicked = new EventEmitter();

  selectedItem: DrawingOverlay;
  selectedKeys: DrawingOverlay[] = [];
  userToggleInProgress = false;
  currentOverlayToggleComponent: { component?: { id: string }; option?: (key: string, value?: boolean) => boolean };
  lastItemClicked: string;
  currentToggledOnId: string;
  showNewVersionOverlay: boolean = false;
  unsubscribe = new Subject<void>();

  constructor(
    private savedOverlaysService: SavedOverlaysService,
    private featureFlagsApi: FeatureFlagsApi,
    private drawingCompareFacade: DrawingCompareFacade,
    private drawingsApi: DrawingsApi
  ) {
    // this gets invoked, at minimum, when the user clicks the Close Overlay button on the Alert that appears above the drawing window
    this.savedOverlaysService.notifyOverlayClosed$.pipe(takeUntil(this.unsubscribe)).subscribe((x) => {
      this.resetActiveOverlay();
    });

    combineLatest([this.drawingCompareFacade.showNewVersionOverlay$, this.drawingsApi.selectedDrawing$])
      .pipe(
        withLatestFrom(this.drawingsApi.allActiveDrawings$),
        map(([[toggleState, selectedDrawing], activeDrawings]) => ({ toggleState, selectedDrawing, activeDrawings })),
        takeUntilDestroyed()
      )
      .subscribe(({ toggleState, selectedDrawing, activeDrawings }) => {
        this.showNewVersionOverlay = toggleState;
        const newOverlay = this.overlaysForDrawing?.find(
          (overlay) =>
            overlay?.revisedDrawingId === selectedDrawing?.id &&
            !activeDrawings.some((activeDrawing) => activeDrawing.id === overlay.initialDrawingId)
        );

        if (this.showNewVersionOverlay && !!newOverlay) {
          this.currentToggledOnId = newOverlay.id;
          this.showOverlayClicked.emit({ show: true, overlayId: newOverlay.id });
        }
      });
  }

  ngOnChanges(changes: SimpleChanges) {
    const nameof = <T>(name: keyof T) => name as string;
    const fieldName = nameof<SavedOverlaysComponent>('overlaysForDrawing');
    const change = changes[fieldName];

    if (change?.firstChange) {
      const activeId = this.drawingCompareFacade.activeOverlay()?.id;
      if (activeId && change.currentValue?.some((ol: DrawingOverlay) => ol.id === activeId)) {
        this.currentToggledOnId = activeId;
        setTimeout(() => this.setCurrentOverlayToggleState(true));
      }
      return;
    }

    if (change && !change.firstChange) {
      const previousValue = change.previousValue as DrawingOverlay[];
      const currentValue = change.currentValue as DrawingOverlay[];
      const idsPrevious = previousValue ? previousValue.map((ol) => ol.id).join() : '';
      const idsCurrent = currentValue ? currentValue.map((ol) => ol.id).join() : '';

      if (idsPrevious != idsCurrent) {
        const currentStillPresent = currentValue?.some((ol) => ol.id === this.currentToggledOnId);
        if (!currentStillPresent) {
          this.resetActiveOverlay();
        }
      }
    }
  }

  resetActiveOverlay() {
    if (this.getCurrentOverlayToggleState()) {
      // make sure we know that this is not a user click
      this.lastItemClicked = undefined;

      this.setCurrentOverlayToggleState(false);
      this.showOverlayClicked.emit({ show: false, overlayId: this.currentToggledOnId });
      this.currentToggledOnId = undefined;
    }
  }

  // DevExtreme 'switch' does seem to initialize from a value property binding, but it does not seem to respond to
  // value property binding *changes*, so we talk to it directly.
  setCurrentOverlayToggleState(state: boolean) {
    if (this.currentOverlayToggleComponent?.option) this.currentOverlayToggleComponent.option('value', state);
  }

  // DevExtreme 'switch' does seem to initialize from a value property binding, but it does not seem to respond to
  // value property binding *changes*, so we talk to it directly.
  getCurrentOverlayToggleState(): boolean {
    let state = false;
    this.drawingCompareFacade.toggleNewVersionOverlay(false);
    if (this.currentOverlayToggleComponent?.option) state = this.currentOverlayToggleComponent.option('value');

    return state;
  }

  onToggleValueChanged(e, itemId) {
    const valueWasChangedByUser = itemId && itemId === this.lastItemClicked;

    if (valueWasChangedByUser) {
      this.userToggleInProgress = false;

      if (
        (this.currentOverlayToggleComponent && this.currentOverlayToggleComponent !== e.component) ||
        this.showNewVersionOverlay
      ) {
        this.setCurrentOverlayToggleState(false);
        this.showOverlayClicked.emit({ show: false, overlayId: this.currentToggledOnId });
      }

      this.currentOverlayToggleComponent = e.component;
      if (this.getCurrentOverlayToggleState()) {
        this.currentToggledOnId = itemId;
      } else {
        this.currentToggledOnId = undefined;
      }
      this.showOverlayClicked.emit({ show: e.value, overlayId: itemId });
    }
  }

  onSelectionChanged(e: { addedItems: DrawingOverlay[]; removedItems: DrawingOverlay[] }) {
    if (this.userToggleInProgress) {
      this.selectedKeys = this.selectedItem ? [this.selectedItem] : [];
    } else {
      if (this.selectedKeys.length < 1) {
        this.selectedItem = null;
      }

      if (e.addedItems.length > 0) {
        this.selectItem(e.addedItems[0]);
        this.selectedItem = e.addedItems[0];
      }

      if (e.removedItems.length > 0) {
        this.deselectItem(e.removedItems[0]);
      }

      this.selectedItemChanged.emit(this.selectedKeys.length > 0 ? this.selectedKeys[0] : null);
    }
  }

  selectItem(key: DrawingOverlay) {
    this.selectedKeys = [key];
  }

  deselectItem(key: DrawingOverlay) {
    this.selectedKeys = this.selectedKeys.filter((data) => {
      return data !== key;
    });
  }

  onToggleClick(e, itemId: string) {
    this.userToggleInProgress = true;
    this.lastItemClicked = itemId;
  }

  onRealignButtonClick(overlay: DrawingOverlay) {
    this.drawingCompareFacade.realignDrawingActivated(overlay);
    this.realignDrawingsClicked.emit();
  }

  onSaveOverlayName(newName: string, overlay: DrawingOverlay) {
    const trimmed = newName.trim();
    if (trimmed && trimmed !== overlay.name) {
      this.drawingsApi.updateDrawingOverlay({ ...overlay, name: trimmed });
    }
  }

  deselectAll() {
    this.lastItemClicked = undefined;
    this.currentToggledOnId = undefined;

    this.selectedKeys = [];
    this.selectedItem = null;
    this.setCurrentOverlayToggleState(false);
    this.currentOverlayToggleComponent = null;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
