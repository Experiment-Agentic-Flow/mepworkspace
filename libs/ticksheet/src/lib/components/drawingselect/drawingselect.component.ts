import { Component, OnInit, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
import { DrawingsFacade, Drawing, DrawingsConfig } from '@hcworkspace/drawings';
import { Observable, combineLatest } from 'rxjs';
import { TakeoffFacade, AuthState, ClearToken } from '@hcworkspace/persist';
import {DxScrollViewModule}  from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { map, takeWhile, filter, withLatestFrom } from 'rxjs/operators';
import { FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/drawings';
@Component({
  selector: 'mep-drawingselect',
  templateUrl: './drawingselect.component.html',
  styleUrls: ['./drawingselect.component.scss']
})
export class DrawingselectComponent implements OnInit, OnDestroy {
  // selectedId$: Observable<string>;
  // selectedDrawing$: Observable<Drawing>;
  drawingSub: any;
  // drawingIdSelected: string;
  popupVisible: boolean;
  alive = true;
  selectedId$ = this.drawingsFacade.selectedId$;
  //drawings$ = this.drawingsFacade.allDrawings$;
  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private config: DrawingsConfig, private drawingsFacade: DrawingsFacade,  private store: Store<{ auth: AuthState }>) {
    // this.drawings$ = drawingsFacade.allDrawings$;
    // this.selectedDrawing$ = drawingsFacade.selectedDrawing$;
    // this.selectedId$ = drawingsFacade.selectedId$;
  }

  loadDrawingsBusy$: Observable<boolean>;

  get headers$(): Observable<{ Authorization: string }> {
    return this.store.select(state => state.auth.accessToken).pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }
  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }
  ngOnInit() {

    this.drawingsFacade.convertingDrawings$.pipe(takeWhile(() => this.alive)).subscribe(list => {
      if (list === undefined ||  list.length === 0 && this.popupVisible) {
        this.popupVisible = false;
      }
    })

    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(takeWhile(() => this.alive)).pipe(map(hasloaded => !hasloaded));
    this._drawings$ = combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
       map(([all, converting]) => [...all, ...converting])
    );

    this.drawingsFacade.allDrawings$.pipe().pipe(takeWhile(() => this.alive)).subscribe(list => {
      this.drawingsFacade.selectDrawing(list[0].id);
    });

    // this.drawingsFacade.loaded$.pipe(
    //   filter(loaded => loaded),
    //   withLatestFrom(this.drawingsFacade.allDrawings$),
    //   map( ([loaded, list]) => {
    //     this.drawingIdSelected = list[0].id;
    //     console.log('drawing id set to ' + this.drawingIdSelected);
    //   } )
    // )
    // this.drawingSub = combineLatest(this.drawings$, this.selectedDrawing$, (drawings, selDrawing) => ({
    //   drawings,
    //   selDrawing
    // })).subscribe(pair => {

    //   if(pair.selDrawing){
    //     this.drawingIdSelected = pair.selDrawing.id;
    //   }
    //   if (!pair.selDrawing && pair.drawings && pair.drawings.length > 0) {
    //     this.drawingsFacade.selectDrawing(pair.drawings[0].id);
    //   }
    // });
  }


  onUploadNewDrawing(e) {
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
      this.store.dispatch(new ClearToken());
    }
  }

  ngOnDestroy() {
    //if (this.drawingSub) this.drawingSub.unsubscribe();
    this.alive = false;
  }

}
