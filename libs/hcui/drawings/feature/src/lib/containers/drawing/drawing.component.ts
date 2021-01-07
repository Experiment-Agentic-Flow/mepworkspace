import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, take } from 'rxjs/operators';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { FileUploadedEvent, FileUploadErrorEvent, FileUploadInvalidEvent } from '../../components/file-upload/file-upload.component';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { DrawingsNavigationService } from '../../application-services/drawings-navigation.service';
import { DrawingsDataAccessConfig, DrawingsFacade, Drawing } from '@hcworkspace/hcui/drawings/data-access';
import { StateService } from '../../application-services/state.service';

import { AptrinsicService } from '@hcworkspace/gainsight';
import { identifierModuleUrl } from '@angular/compiler';
import { UploadRequest } from 'libs/hcui/drawings/data-access/src/lib/models/upload-request';


@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DrawingComponent implements OnInit {

  private _drawings$: Observable<Drawing[]>;

  hideSystems$: Observable<boolean>;
  takeoffLink$: Observable<string[]>;

  get headers$(): Observable<{ Authorization: string }> {
    return this.store.select(state => state.auth.token.accessToken).pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }
  get showSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(
      map(drawings => drawings.filter(x => x.isDigitalDrawing).length > 0)
    );
  }
  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert`; }

  loadDrawingsBusy$: Observable<boolean>;

  scheduleItemsFeatureFlag$: Observable<boolean>;

  serverlessConversionFeatureFlag$: Observable<boolean>;

  uploadingDrawings$ = new BehaviorSubject<number>(0);

  showContinueWithoutDrawings$: Observable<boolean>;

  hasUploadedFile = false;

  selectedEstimateId$ = this.stateService.selectedEstimateId$;
  userId = ""; 

  pendingConversions$ = this.drawingsFacade.pendingConversions$;
  conversionResults$ = this.drawingsFacade.conversionResults$;

  constructor(private config: DrawingsDataAccessConfig, private store: Store<{ auth: AuthState }>,
    private drawingsFacade: DrawingsFacade,
    private aptrinsic: AptrinsicService,
    navService: DrawingsNavigationService,
    private stateService: StateService) {
    this.hideSystems$ = navService.hideSystems$;
    this.takeoffLink$ = navService.menuItems$.pipe(
      map(items => items.filter(i => i.link === '/takeoff' || i.link === '/ticksheet').map(i => i.link))
    );
  }

  //Conversion Serverless PoC
  requestUpload(event: UploadRequest){
    this.drawingsFacade.uploadDrawingBatch(event);
  }

  queryUpload(event){
    this.drawingsFacade.queryDrawings(event.url, event.conversionId, event.estimateId);
  }


  fileUploadComplete = (event: FileUploadedEvent<{ convertId: string }>) => {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value - 1);
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
      .pipe(
        take(1))
      .subscribe(([estimateId, userId]) => {
        this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name, estimateId, userId)
      });
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.stateService.clearToken();
    }
    this.uploadingDrawings$.next(this.uploadingDrawings$.value - 1);
  }

  fileUploadAborted() {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value - 1);
  }

  fileUploadStarted() {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value + 1);
    this.hasUploadedFile = true;
  }

  fileUploadInvalidType(event: FileUploadInvalidEvent) {
    this.aptrinsic.aptrinsicTrack(this.aptrinsic.DU_InvalidFileType, { [this.aptrinsic.DU_FileType]: event.fileType.toLowerCase().trim() });
  }

  onDeleteDrawing() {
    this.hasUploadedFile = false;
  }

  ngOnInit() {

    this.stateService.userId$.pipe(map(id=>{
      this.userId = id;
    }))

    this.scheduleItemsFeatureFlag$ = this.stateService.featureScheduleItems$;
    this.serverlessConversionFeatureFlag$ = this.stateService.featureServerlessConversion$;
    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(map(hasloaded => !hasloaded));
    this._drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all.filter(d => d.isDigitalDrawing), ...converting])
    );

    this.showContinueWithoutDrawings$ = combineLatest([this._drawings$, this.uploadingDrawings$]).pipe(
      map(([drawings, uploading]) => {
        if (drawings.length === 0 && uploading === 0 && !this.hasUploadedFile) {
          return true;
        }
        return false;
      })
    );
  }
}
