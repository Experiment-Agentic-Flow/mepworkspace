import { Component, OnInit, ChangeDetectionStrategy, OnDestroy, ViewChild } from '@angular/core';
import { map, switchMap, take, takeWhile } from 'rxjs/operators';
import { Observable, combineLatest, BehaviorSubject, of } from 'rxjs';
import {
  FileUploadedEvent,
  FileUploadErrorEvent,
  FileUploadInvalidEvent
} from '@hcworkspace/shared/drawings/feature';
import { DrawingsNavigationService } from '../../application-services/drawings-navigation.service';
import { DrawingsDataAccessConfig, DrawingsFacade, Drawing, UploadRequest } from '@hcworkspace/shared/drawings/data-access';
import { StateService } from '../../application-services/state.service';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { Router } from '@angular/router';
import { NewDrawingListComponent } from 'libs/shared/drawings/feature/src/lib/components/new-drawing-list/new-drawing-list.component';

@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingComponent implements OnInit, OnDestroy {

  private _drawings$: Observable<Drawing[]>;
  alive = true;
  digitalDrawings: Drawing[];
  selectedEstimate: any;
  hideSystems$: Observable<boolean>;
  takeoffLink$: Observable<string[]>;
  takeoffLink: string;
  //it will be removed when we no longer need the FF
  drawingFeatureSwitch: boolean;
  enableNewDrawingList: boolean;
  canShowDrawingActionPanel$ = this.drawingsFacade.selectedDrawingIds$.pipe(switchMap( ids => of ( ids.length >0 )));
  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map((token) => ({ Authorization: `Bearer ${token}` })));
  }
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }
  get showSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(
      map((drawings) => drawings.filter((x) => x.isDigitalDrawing).length > 0)
    );
  }
  get uploadUrl() {
    return `${this.config.drawingsConvertURI}/convert`;
  }

  loadDrawingsBusy$: Observable<boolean>;

  scheduleItemsFeatureFlag$: Observable<boolean>;

  serverlessConversionFeatureFlag$: Observable<boolean>;

  uploadingDrawings$ = new BehaviorSubject<number>(0);

  showContinueWithoutDrawings$: Observable<boolean>;

  hasUploadedFile = false;
  userId = ""; 

  pendingConversions$ = this.drawingsFacade.pendingConversions$;
  conversionResults$ = this.drawingsFacade.conversionResults$;
  isNewApplicationNavigationEnabled$: Observable<boolean>;

  constructor(
    private config: DrawingsDataAccessConfig,
    private drawingsFacade: DrawingsFacade,
    private aptrinsic: AptrinsicService,
    navService: DrawingsNavigationService,
    private stateService: StateService,
    private router: Router
    ) {
    this.hideSystems$ = navService.hideSystems$;

    this.takeoffLink$ = navService.menuItems$.pipe(
      map((items) => items.filter((i) => i.link === '/takeoff' || i.link === '/ticksheet').map((i) => i.link))
    );

    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
    this.stateService.enableNewDrawingList$.pipe(takeWhile(() => this.alive)).subscribe(enableDrawingList => {
      this.enableNewDrawingList = enableDrawingList;
      this.drawingFeatureSwitch = this.enableNewDrawingList ? true : false;
    });
  }

  // Conversion Serverless
  requestUpload(event: UploadRequest){
    this.drawingsFacade.uploadDrawingBatch(event);
  }

  queryUpload(event){
    this.drawingsFacade.queryDrawings(event.conversionId, event.estimateId);
  }


  fileUploadComplete = (event: FileUploadedEvent<{ convertId: string }>) => {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value - 1);
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
      .pipe(take(1))
      .subscribe(([estimateId, userId]) => {
        this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name, estimateId, userId);
      });
  };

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
    this.aptrinsic.aptrinsicTrack(this.aptrinsic.DU_InvalidFileType, {
      [this.aptrinsic.DU_FileType]: event.fileType.toLowerCase().trim(),
    });
  }

  onDeleteDrawing() {
    this.hasUploadedFile = false;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  ngOnInit() {

    this.stateService.userId$.pipe(map(id=>{
      this.userId = id;
    }))

    this.scheduleItemsFeatureFlag$ = this.stateService.featureScheduleItems$;
    this.serverlessConversionFeatureFlag$ = this.stateService.featureServerlessConversion$;
    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(map((hasloaded) => !hasloaded));
    this._drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all.filter((d) => d.isDigitalDrawing), ...converting])
    );

    this.showContinueWithoutDrawings$ = combineLatest([this._drawings$, this.uploadingDrawings$]).pipe(
      map(([drawings, uploading]) => {
        if (drawings.length === 0 && uploading === 0 && !this.hasUploadedFile) {
          return true;
        }
        return false;
      })
    );


    this._drawings$.pipe(takeWhile(() => this.alive)).subscribe(allDrawings => {
      this.digitalDrawings = allDrawings;
    });

    this.stateService.selectedEstimate$
      .pipe(
        takeWhile(() => this.alive))
      .subscribe((estimate) => this.selectedEstimate = estimate);


    this.takeoffLink$
      .pipe(
        takeWhile(() => this.alive))
    .subscribe((urls) => this.takeoffLink = urls[0]);
  }

  oncancelDrawingListPanel() {
    this.drawingsFacade.clearSelectedDrawingIds();
  }

  onSwitchDrawingPage(e){
    this.drawingFeatureSwitch  = e.value;
  }

}
