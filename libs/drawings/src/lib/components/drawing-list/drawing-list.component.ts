import { Component, Input, HostListener, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DrawingListModel } from './drawing-list.model';
import { confirm, custom } from 'devextreme/ui/dialog';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Drawing } from '../../models/drawing-model';
import { ReplaySubject, Observable, of } from 'rxjs';
import { tap, switchMap, delay, combineLatest } from 'rxjs/operators';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss'],
})

export class DrawingListComponent implements OnInit {

  // Purposely using replay instead of behaviour subject here due to issue with scheduler in jasmine tests, it serves the same purpose.
  private isEditingDrawingSource: ReplaySubject<DrawingListModel> = new ReplaySubject(1);
  private isConvertingSource: ReplaySubject<DrawingListModel[]> = new ReplaySubject(1);
  private currentlyEditingDrawing: DrawingListModel;
  private originalDrawingName: string;
  private drawingModels: DrawingListModel[] = [];

  drawingsDataSource: DataSource;
  currentlyPreviewingDrawing: DrawingListModel;
  hasImageLoaded = false;
  allowReordering$: Observable<boolean>;

  constructor(private drawingsFacade: DrawingsFacade) {
  }

  ngOnInit(): void {
    const isEditing$ = this.isEditingDrawingSource.pipe(
      switchMap((drawing) => of(Boolean(drawing)))
    );
    this.isEditingDrawingSource.next(null); // Need to provide an initial value so that there is already a value on the stream upon subscription.

    const isConverting$ = this.isConvertingSource.pipe(
      switchMap(drawings => of(drawings.findIndex(x => x.isConverting) >= 0))
      );

    this.allowReordering$ = isConverting$.pipe(
      combineLatest(isEditing$),
      switchMap(([isConverting, isEditing])=> of(!isConverting && !isEditing)),
      // This following relates to a user clicking on an actionable element whilst being in edit mode.
      // Toggling this flag will cause the list immediateley re-renders the DOM items (to show/hide the move handle)
      // as a result any click events to actionable element (edit, delete, preview) on the items will be lost.
      // By adding the delay we allow time for that event to be registered.
      delay(10),
    );
  }

  @Input()
  set drawings(drawings: Drawing[]) {

    if(!this.isDrawingEditValid()) this.cancelEdit(this.currentlyEditingDrawing);

    this.drawingModels = drawings ? drawings.map(drawing => {
      // Don't replace the currently editing drawing when the list of drawings is refreshed
      return this.currentlyEditingDrawing && drawing.id === this.currentlyEditingDrawing.id ? this.currentlyEditingDrawing : new DrawingListModel(drawing)
    }) : [];

    this.isConvertingSource.next(this.drawingModels);

    this.drawingsDataSource = new DataSource({
      store: new ArrayStore({
        data: this.drawingModels,
      }),
      sort: [
        { getter: "isConverting", desc: false },
        { getter: "order", desc: false }
      ]
    });
  }

  public previewDrawing(drawingModel: DrawingListModel) {
    this.currentlyPreviewingDrawing = drawingModel;
  }

  public onModalClick(event) {
    if(!document.getElementById('preview-container').contains(event.target)) {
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

  deleteDrawing(drawing: DrawingListModel) {
    //const result = confirm('Are you sure want to delete the drawing?', 'Delete Drawing');

    const confirmDelete = custom({
      title: "Delete drawing?",
      message: "Are you sure you want to delete drawing \"" + drawing.name + "\"?",
      buttons: [{
        text: "Cancel",
        onClick: (e) => {
          return false;
        }
      }, {
        text: "Delete drawing",
        elementAttr: { class: 'modal-delete-button' },
        onClick: (e) => {
          return true;
        }
      } ],
      showTitle: true
    }).show();

    confirmDelete.then((dialogResult) => {
      if (dialogResult) {
        this.drawingsFacade.deleteDrawing(drawing.id);
      }
    })
  }

  isEditing(drawing: DrawingListModel) {
    if (!this.currentlyEditingDrawing) { return false; }

    return drawing.id === this.currentlyEditingDrawing.id;
  }

  beginEdit(drawing: DrawingListModel) {
    this.isEditingDrawingSource.next(drawing);
    this.currentlyEditingDrawing = drawing;
    this.originalDrawingName = drawing.name;
  }

  cancelEdit(drawing: DrawingListModel) {
    if (!this.currentlyEditingDrawing) { return; }

    this.currentlyEditingDrawing = null;
    this.isEditingDrawingSource.next(null);
    drawing.name = this.originalDrawingName;
  }

  acceptEdit(drawing: DrawingListModel) {

    if (!this.currentlyEditingDrawing) { return; }
    this.currentlyEditingDrawing = null;
    this.isEditingDrawingSource.next(null);

    if (this.originalDrawingName && this.originalDrawingName.trim() !== drawing.name.trim()) {
      // The state change will cause the list to recreate all it's items (by items I mean the DOM represenation of DrawingListModels).
      // When moving from item a -> b if a is changed b will not recieve the click event and so will not enter edit mode.
      // The delay esures that item b enters edit mode before the list is recreated.
      setTimeout(() => this.drawingsFacade.editDrawingName(drawing.id, drawing.name, this.originalDrawingName), 10);
    }
  }

  @HostListener('document:keyup', ['$event.key'])
  handleKeyup(key: string) {
    switch(key) {
      case 'Enter':
        if(!this.isDrawingEditValid()){
          return;
        }
        this.acceptEdit(this.currentlyEditingDrawing);
        break;
      case 'Escape':
        this.cancelEdit(this.currentlyEditingDrawing);
        break;
    }
    return true;
  }

  @HostListener('document:mouseup', ["$event.target.attributes.getNamedItem('data-save')"])
  handleMouseup(save: Attr) {

    if(!this.isDrawingEditValid())
    {
      this.cancelEdit(this.currentlyEditingDrawing);
      return false;
    }
    else if(!save || save.value !== 'false') {
      this.acceptEdit(this.currentlyEditingDrawing);
    }
    return true;
  }

  itemReordered(e: { fromIndex: number, toIndex: number, itemData: DrawingListModel }) {

    // Get a reference point so we can determine where the drawing has moved in relation to the overall list of ordered drawings.
    const listDrawings: DrawingListModel[] = this.drawingsDataSource.items();
    const orderedDrawings = this.drawingModels.filter(x => !x.isConverting).sort((a: DrawingListModel, b: DrawingListModel) => a.order - b.order);
    const referenceDrawingIndex = orderedDrawings.findIndex((d) => d.id === listDrawings[e.toIndex].id);

    let newOrder = 0;
    if (referenceDrawingIndex === 0) { // moved to the very top
      newOrder = orderedDrawings[referenceDrawingIndex].order - 0.001;
    }
    else if (referenceDrawingIndex === orderedDrawings.length - 1) { // moved to very bottom
      newOrder = orderedDrawings[referenceDrawingIndex].order + 0.001
    }
    else { // moved somewhere in the middle either above or below the reference drawing.
      let drawingOrderBelow;
      let drawingOrderAbove;
      if (e.toIndex > e.fromIndex) { // moved downwards, the ref drawing is above.
        drawingOrderAbove = orderedDrawings[referenceDrawingIndex].order;
        drawingOrderBelow = orderedDrawings[referenceDrawingIndex + 1].order;
      }
      else { // moved upwards, the ref drawing is below.
        drawingOrderAbove = orderedDrawings[referenceDrawingIndex - 1].order;
        drawingOrderBelow = orderedDrawings[referenceDrawingIndex].order;
      }
      newOrder = ((drawingOrderBelow - drawingOrderAbove) / 2) + drawingOrderAbove;
    }

    this.drawingsFacade.editDrawingOrder(e.itemData.id, parseFloat(newOrder.toFixed(10)), e.itemData.order);
  }

  private isDrawingEditValid() {
    return this.currentlyEditingDrawing && this.currentlyEditingDrawing.name.trim() !== ''
  }
}
