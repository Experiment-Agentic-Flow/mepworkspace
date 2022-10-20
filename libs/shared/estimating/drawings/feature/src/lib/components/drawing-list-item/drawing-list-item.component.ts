import { Component, Input, Output, EventEmitter, OnInit, ViewChild, AfterViewInit, ElementRef } from '@angular/core';
import { filter, tap, takeWhile, switchMap, mapTo } from 'rxjs/operators';
import { fromEvent, of, merge } from 'rxjs';
import { DrawingListModel } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-drawings-list-item',
  templateUrl: './drawing-list-item.component.html',
  styleUrls: ['./drawing-list-item.component.scss'],
})
export class DrawingListItemComponent implements OnInit, AfterViewInit {
  constructor() {}

  originalDrawingName: string;

  @ViewChild('drawingEditForm', { static: true }) editForm;

  @ViewChild('drawingEditor') drawingEditor;

  @Output() previewDrawing = new EventEmitter<DrawingListModel>();
  @Output() beginEdit = new EventEmitter<DrawingListModel>();
  @Output() cancelEdit = new EventEmitter<DrawingListModel>();
  @Output() acceptEdit = new EventEmitter<DrawingListModel>();
  @Output() deleteDrawing = new EventEmitter<DrawingListModel>();

  @Input() drawing: DrawingListModel;
  @Input() isEditing: boolean;
  @Input() index: number;
  @Input() isNewGraphicalTakeoff: boolean;

  ngAfterViewInit(): void {
    // Note: with the removal of "allowItemReordering" the drawinglistitems list is not re-rendered every time there's a change,
    // therefore this ngafterviewinit only runs once when the list first renders and never again. Disabled this check for isEditing and moved
    // to filter on it in the merge below
    // if(!this.isEditing) return;

    const escapeKeyPress$ = fromEvent(this.drawingEditor.nativeElement, 'keyup').pipe(
      filter((event: KeyboardEvent) => event.key === 'Escape'),
      mapTo(false)
    );

    const enterKeyPress$ = fromEvent(this.drawingEditor.nativeElement, 'keyup').pipe(
      filter((event: KeyboardEvent) => event.key === 'Enter'),
      switchMap(() => of(this.editForm.valid))
    );

    const focusLost$ = fromEvent(this.drawingEditor.nativeElement, 'focusout').pipe(
      switchMap(() => of(this.editForm.valid))
    );

    merge(escapeKeyPress$, enterKeyPress$, focusLost$)
      .pipe(
        filter((_) => this.isEditing), // this prevents additional focusLost$ events after a keypress event
        takeWhile(() => this.isEditing)
      )
      .subscribe((commitChanges) => {
        commitChanges ? this.acceptEdit.emit(this.drawing) : this.cancelEdit.emit(this.drawing);
      });
  }

  ngOnInit() {
    this.originalDrawingName = this.drawing.name;
  }
}
