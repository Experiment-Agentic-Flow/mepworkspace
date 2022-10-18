import { Component, Input, OnInit, EventEmitter, Output, OnDestroy } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { custom, alert } from 'devextreme/ui/dialog';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Observable, of, combineLatest, BehaviorSubject } from 'rxjs';
import { switchMap, take, takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { Drawing, DrawingListModel } from '@hcworkspace/shared/estimating/drawings/model';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss'],
})
export class DrawingListComponent implements OnInit, OnDestroy {
  alive = true;
  allowReordering$: Observable<boolean>;
  private allDrawings$: BehaviorSubject<DrawingListModel[]> = new BehaviorSubject(null);
  currentlyEditingDrawing$: BehaviorSubject<DrawingListModel> = new BehaviorSubject(null);
  currentlyPreviewingDrawing: DrawingListModel;
  drawingModels: DrawingListModel[] = [];
  drawingsDataSource: DataSource;
  hasImageLoaded = false;
  private originalDrawingName: string;

  selectionModeValue = 'none';
  selectedDrawingIds: string[];
  showBusy$ = new BehaviorSubject(false);

  @Input() isNewGraphicalTakeoff: boolean;
  @Output() deleteClicked = new EventEmitter<void>();

  constructor(
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  dialogFns: DialogFnsType = { alert, custom };

  ngOnInit(): void {
    this.drawingsFacade.selectedDrawingIds$
      .pipe(takeWhile((_) => this.alive))
      .subscribe((ids) => (this.selectedDrawingIds = ids));
    this.stateService.enableMultiSelection$
      .pipe(takeWhile((_) => this.alive))
      .subscribe((value) => (this.selectionModeValue = value ? 'multiple' : 'none'));
    const isConverting$ = this.allDrawings$.pipe(
      switchMap((drawings) => of(drawings.findIndex((x) => x.isConverting) >= 0))
    );

    // This code doesn't run: HON-5771 HON-6781 "allowItemReordering" deprecated in DevExtreme v20.2
    // Removed because drawing list functionality is migrating to new takeoff (and re-ordering drawings has been broken for some time)
    this.allowReordering$ = combineLatest([
      isConverting$,
      this.currentlyEditingDrawing$,
      this.stateService.enableReordering$,
    ]).pipe(
      switchMap(([isConverting, editingDrawing, enableReordering]) =>
        of(!isConverting && !editingDrawing && enableReordering)
      )
    );
  }

  @Input()
  set drawings(drawings: Drawing[]) {
    this.drawingModels = drawings
      ? drawings.map((drawing) => {
          // Don't replace the currently editing drawing when the list of drawings is refreshed
          return this.currentlyEditingDrawing$.value && drawing.id === this.currentlyEditingDrawing$.value.id
            ? this.currentlyEditingDrawing$.value
            : new DrawingListModel(drawing);
        })
      : [];

    this.drawingsDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.drawingModels,
      }),
      sort: [
        { selector: 'isConverting', desc: false },
        { selector: 'order', desc: false },
      ],
      paginate: false,
    });

    this.allDrawings$.next(this.drawingModels);
  }

  public previewDrawing(drawingModel: DrawingListModel) {
    this.currentlyPreviewingDrawing = drawingModel;
  }

  public onModalClick(event) {
    if (!document.getElementById('preview-container').contains(event.target)) {
      this.imagePopupHidden();
    }
  }

  public imagePopupHidden() {
    this.hasImageLoaded = false;
    this.currentlyPreviewingDrawing = null;
  }

  public imageLoaded() {
    this.hasImageLoaded = true;
  }

  beginEdit(drawing: DrawingListModel) {
    this.currentlyEditingDrawing$.next(drawing);
    this.originalDrawingName = drawing.name;
  }

  cancelEdit(drawing: DrawingListModel) {
    this.currentlyEditingDrawing$.next(null);
    drawing.name = this.originalDrawingName;
  }

  acceptEdit(drawing: DrawingListModel) {
    this.currentlyEditingDrawing$.next(null);

    if (this.originalDrawingName && this.originalDrawingName.trim() !== drawing.name.trim()) {
      // The state change will cause the list to recreate all it's items (by items I mean the DOM represenation of DrawingListModels).
      // When moving from item a -> b if a is changed b will not recieve the click event and so will not enter edit mode.
      // The delay esures that item b enters edit mode before the list is recreated.
      setTimeout(() => this.drawingsFacade.editDrawingName(drawing.id, drawing.name, this.originalDrawingName), 10);
    }
  }

  // This code doesn't run: HON-5771 HON-6781 "allowItemReordering" deprecated in DevExtreme v20.2
  // Removed as because drawing list functionality is migrating to new takeoff (and re-ordering drawings has been broken for some time)
  itemReordered(e: { fromIndex: number; toIndex: number; itemData: DrawingListModel }) {
    // Get a reference point so we can determine where the drawing has moved in relation to the overall list of ordered drawings.
    const listDrawings: DrawingListModel[] = this.drawingsDataSource.items();
    const orderedDrawings = this.drawingModels
      .filter((x) => !x.isConverting)
      .sort((a: DrawingListModel, b: DrawingListModel) => a.order - b.order);
    const referenceDrawingIndex = orderedDrawings.findIndex((d) => d.id === listDrawings[e.toIndex].id);

    let newOrder = 0;
    if (referenceDrawingIndex === 0) {
      // moved to the very top
      newOrder = orderedDrawings[referenceDrawingIndex].order - 0.001;
    } else if (referenceDrawingIndex === orderedDrawings.length - 1) {
      // moved to very bottom
      newOrder = orderedDrawings[referenceDrawingIndex].order + 0.001;
    } else {
      // moved somewhere in the middle either above or below the reference drawing.
      let drawingOrderBelow;
      let drawingOrderAbove;
      if (e.toIndex > e.fromIndex) {
        // moved downwards, the ref drawing is above.
        drawingOrderAbove = orderedDrawings[referenceDrawingIndex].order;
        drawingOrderBelow = orderedDrawings[referenceDrawingIndex + 1].order;
      } else {
        // moved upwards, the ref drawing is below.
        drawingOrderAbove = orderedDrawings[referenceDrawingIndex - 1].order;
        drawingOrderBelow = orderedDrawings[referenceDrawingIndex].order;
      }
      newOrder = (drawingOrderBelow - drawingOrderAbove) / 2 + drawingOrderAbove;
    }

    this.drawingsFacade.editDrawingOrder(e.itemData.id, parseFloat(newOrder.toFixed(10)), e.itemData.order);
  }

  onSelectionChanged(e) {
    this.drawingsFacade.setSelectedDrawingIds(this.selectedDrawingIds);
  }

  async deleteDrawing(drawing: DrawingListModel) {
    this.showBusy$.next(true);
    const canDeleteDrawing = await this.stateService.canDeleteDrawing(drawing.id).pipe(take(1)).toPromise();
    this.showBusy$.next(false);

    if (!canDeleteDrawing) {
      this.dialogFns.alert(
        this.translocoService.translate('drawingsFeature.drawings.cannotDeleteMessage'),
        this.translocoService.translate('drawingsFeature.drawings.cannotDeleteHeader')
      );
    } else {
      const confirmDelete: Promise<boolean> = this.dialogFns
        .custom({
          title: this.translocoService.translate('drawingsFeature.drawings.deleteDrawing'),
          messageHtml: this.translocoService.translate('drawingsFeature.drawings.sureToDelete', {
            drawingName: drawing.name,
          }),
          buttons: [
            { text: this.translocoService.translate('cancel'), onClick: () => false },
            {
              text: this.translocoService.translate('drawingsFeature.drawings.deleteDrawing'),
              elementAttr: { class: 'modal-delete-button' },
              onClick: () => true,
            },
          ],
          showTitle: true,
        })
        .show();

      this.deleteClicked.emit();

      if (await confirmDelete) {
        this.drawingsFacade.deleteDrawing(drawing.id);
      }
    }
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
