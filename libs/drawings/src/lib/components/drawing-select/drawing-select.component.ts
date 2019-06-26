import { DrawingsFacade } from './../../+state/drawings.facade';
import { DrawingsConfig } from './../../config/drawings.config';
import { Drawing } from './../../models/drawing-model';
import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/drawings';
import { watch } from "rxjs-watcher";
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawing-select',
  templateUrl: './drawing-select.component.html',
  styleUrls: ['./drawing-select.component.scss']
})
export class DrawingSelectComponent implements OnInit, OnDestroy {
  drawingIdSelected: string;
  popupVisible: boolean;
  alive = true;
  sortedDrawings$: Observable<Drawing[]>;

  selectedId$ = this.drawingsFacade.selectedId$;
  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private config: DrawingsConfig, private drawingsFacade: DrawingsFacade, private stateService: StateService) { }

  loadDrawingsBusy$: Observable<boolean>;

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }

  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  ngOnInit() {
    this.sortedDrawings$ =  this.drawingsFacade.allDrawings$.pipe(
      map(drawings => {
        console.log(drawings);
        if(drawings && drawings.length > 0) {
          drawings = drawings.sort((a, b) => a.order > b.order ? 1 : a.order < b.order ? -1 : 0);
          this.drawingsFacade.selectDrawing(drawings[0].id);
        }
        else { drawings = []; }

        return drawings;
      })
    );

    this.drawingsFacade.convertingDrawings$.pipe(
      watch("watch convertingDrawings$", 120),
      takeWhile(() => this.alive)).subscribe(list => {
        if (!list || list.length === 0 && this.popupVisible) {
        this.popupVisible = false;
      }
    });

    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(
      watch("watch busyLoaded$", 60),
      takeWhile(() => this.alive),
      map(hasloaded => !hasloaded)
    );

    this._drawings$ = combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
      watch("watch busyLoaded internal allDrawings$ and convertingDrawings$", 60),
      map(([all, converting]) => [...all, ...converting])
    );
  }

  onUploadNewDrawing() {
    this.popupVisible = true;
  }

  onDrawingChanged(event) {
    this.popupVisible = false;
    this.drawingsFacade.selectDrawing(event.id);
    this.onDrawingSelected(event);
  }

  onDrawingSelected(event: any) {
    this.drawingSelectedEvent.emit(event);
  }

  fileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.stateService.clearSession();
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
