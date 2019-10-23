import { DrawingsFacade } from './../../+state/drawings.facade';
import { DrawingsConfig } from './../../config/drawings.config';
import { Drawing } from './../../models/drawing-model';
import { Component, OnInit, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { map, takeWhile, take } from 'rxjs/operators';
import { FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/drawings';
import { StateService } from '../../application-services/state.service';
import { watch } from 'rxjs-watcher';

@Component({
  selector: 'mep-drawing-select',
  templateUrl: './drawing-select.component.html',
  styleUrls: ['./drawing-select.component.scss']
})
export class DrawingSelectComponent implements OnInit, OnDestroy {
  drawingIdSelected: string;
  popupVisible: boolean;
  alive = true;  
  sortedDrawings$: Observable<any[]>;
  sortedDigitalDrawings$: Observable<Drawing[]>;
  selectedId$ = this.drawingsFacade.selectedId$;
  loadDrawingsBusy$: Observable<boolean>;
  showManageDrawings$ = new BehaviorSubject(false);
  featureFlags$: Observable<any>;
  physicalDrawingsLoaded$ = new BehaviorSubject(false);

  showUploadDrawing$: Observable<boolean>;

  @Input() manageDrawings: boolean;

  @Input() isDisabled: boolean;

  @Input() showUploadDrawing;

  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private config: DrawingsConfig, private drawingsFacade: DrawingsFacade, private stateService: StateService) {
  }

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }

  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  ngOnInit() {
    this.sortedDrawings$ = combineLatest([this.drawingsFacade.selectedDrawing$, this.drawingsFacade.allDrawings$, this.stateService.physicalDrawings$]).pipe(
      watch('drawing select', 500),
      map(([selectedDrawing, allDrawings, physicalDrawings]) => {

        if (physicalDrawings && physicalDrawings.length > 0){   
          this.physicalDrawingsLoaded$.next(true); 
          return physicalDrawings;
        }


        if (allDrawings && allDrawings.length > 0) {
          allDrawings = allDrawings.sort((a, b) => a.order > b.order ? 1 : a.order < b.order ? -1 : 0);
          if (!selectedDrawing) { this.drawingsFacade.selectDrawing(allDrawings[0].id); }
        }
        else { allDrawings = []; }

        return allDrawings;
      }));

    this.sortedDigitalDrawings$ = this.sortedDrawings$.pipe(map((drawings) => drawings.filter(drawing=>drawing.isDigitalDrawing)));

    this.drawingsFacade.convertingDrawings$.pipe(
      takeWhile(() => this.alive)).subscribe(list => {
        if (!list || list.length === 0 && this.popupVisible) {
        this.popupVisible = false;
      }
    });

    this.loadDrawingsBusy$ = combineLatest([this.drawingsFacade.loaded$, this.physicalDrawingsLoaded$]).pipe(
      takeWhile(() => this.alive),
      map((digitalHasloaded, physicalHasLoaded) => {
        return !digitalHasloaded  || !physicalHasLoaded;
      })
    );

    this._drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all, ...converting])
    );

    this.featureFlags$ = this.stateService.featureFlags$;

    this.showUploadDrawing$ =  combineLatest([this.drawingsFacade.allDrawings$, this.featureFlags$]).pipe(
        map(([drawings, flags]) => !flags['TruEst_Drawings_PhysicalDrawingList'] ? this.showUploadDrawing : this.showUploadDrawing && drawings.some(d => d.isDigitalDrawing)));
  }

  onUploadNewDrawing() {
    this.popupVisible = true;
  }

  onManageDrawings() {
    this.showManageDrawings$.next(true);
  }

  savePhysicalDrawings(physicalDrawings) {
    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((estimate) => {
      const updatedEstimate = { ...estimate, physicalDrawings: physicalDrawings };
      console.log(updatedEstimate);
      this.stateService.saveEstimate(updatedEstimate);
    });
  }

  cancelPhysicalDrawings() {
    this.showManageDrawings$.next(false);
  }

  onDrawingChanged(event) {
    if (event) {
      this.popupVisible = false;
      this.drawingsFacade.selectDrawing(event.id);
      this.onDrawingSelected(event);
    }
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