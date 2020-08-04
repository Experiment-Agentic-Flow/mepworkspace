import { Component, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, delay, tap } from 'rxjs/operators';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { FileUploadedEvent, FileUploadErrorEvent, FileUploadInvalidEvent } from '../../components/file-upload/file-upload.component';
import { Drawing } from '../../models/drawing-model';
import { ClearToken, LicenseFacade } from '@hcworkspace/persist';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { UploadDrawingsPage } from 'common_e2e_files/pages/drawings/upload-drawings.page';

@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DrawingComponent implements OnInit {
  
  constructor(private config: DrawingsConfig, private store: Store<{auth: AuthState}>, private drawingsFacade: DrawingsFacade, private licenseFacade: LicenseFacade, private aptrinsic: AptrinsicService) {
    
  }

  loadDrawingsBusy$: Observable<boolean>;

  scheduleItemsFeatureFlag$: Observable<boolean>;

  get headers$(): Observable<{ Authorization: string }> { 
    return this.store.select(state => state.auth.accessToken).pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }

  public uploadingDrawings$ = new BehaviorSubject<number>(0);
  
  public showContinueWithoutDrawings$: Observable<boolean>;
  
  get showSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(
      map(drawings => drawings.filter(x=> x.isDigitalDrawing).length > 0), tap((val) => "can select systems is: " + val));
  }

  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  fileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value -1);
    this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.store.dispatch(new ClearToken());
    }
    this.uploadingDrawings$.next(this.uploadingDrawings$.value -1);
  }

  fileUploadAborted() {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value -1);
  }

  fileUploadStarted() {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value +1);
    this.hasUploadedFile = true;
  }

  fileUploadInvalidType(event: FileUploadInvalidEvent) {
    this.aptrinsic.aptrinsicTrack(this.aptrinsic.DU_InvalidFileType, {[this.aptrinsic.DU_FileType]: event.fileType.toLowerCase().trim()});
  }

  onDeleteDrawing() {
    this.hasUploadedFile = false;    
  }
  
  hasUploadedFile: boolean = false;

  ngOnInit() {
    this.scheduleItemsFeatureFlag$ = this.licenseFacade.featureScheduleItems$;
    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(map(hasloaded => !hasloaded));
    this._drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all.filter(d => d.isDigitalDrawing), ...converting])
    );

    this.showContinueWithoutDrawings$ = combineLatest([this._drawings$, this.uploadingDrawings$]).pipe(
      map(([drawings, uploading]) => {       
        console.log("drawings length: " + drawings.length + ", hasUploadedFile: " + this.hasUploadedFile);
        
        if (drawings.length === 0 && uploading === 0 && !this.hasUploadedFile) {
          return true;
        }
        return false;
      })
    );
  }
}
