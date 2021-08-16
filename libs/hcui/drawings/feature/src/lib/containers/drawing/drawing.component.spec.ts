import { async, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input, Directive, ChangeDetectionStrategy, HostListener } from '@angular/core';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoggerConfig, LogsFacade } from '@hcworkspace/logger';
import { Router, Routes } from '@angular/router';
import { DrawingsNavigationService } from '../../application-services/drawings-navigation.service';
import { DrawingsFacade, Drawing, DrawingsDataAccessConfig, ConversionResult } from '@hcworkspace/shared/drawings/data-access';
import { StateService } from '../../application-services/state.service';
import { AptrinsicService } from '@hcworkspace/gainsight';

@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[routerLink]'
})
// tslint:disable-next-line: directive-class-suffix
export class RouterLinkDirectiveStub {
  // tslint:disable-next-line: no-input-rename
  @Input('routerLink') linkParams: any;
  navigatedTo: any = null;

  @HostListener('click')
  onClick() {
    this.navigatedTo = this.linkParams;
  }
}

describe('DrawingComponent', () => {
  @Component({ template: '' })
  class FakeComponent { }

  @Component({ selector: 'mep-file-upload', template: '' })
  class FileUploadStubComponent {
    @Input() uploadUrl: string;
    @Input() httpHeaders: { Authorization: string };
  }

  @Component({ selector: 'mep-file-upload-serverless', template: '' })
  class FileUploadServerlessStubComponent {
    @Input() httpHeaders: { Authorization: string };
    @Input() estimateId: string;
    @Input() conversionId: string;
    @Input() conversionResults: ConversionResult[];
  }

  @Component({ selector: 'mep-drawings-list', template: '' })
  class DrawingListStubComponent {
    @Input() drawings: Drawing[];
    @Input() isNewGraphicalTakeoff: boolean;
  }

  @Component({ selector: 'mep-drawing-list-actions', template: '' })
  class DrawingListActionsComponent {
    @Input() drawings: Drawing[];
  }

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-button',
    template: ''
  })
  class DxButtonStubComponent {
    @Input() disabled: boolean;
    @Input() text: string;
  }

  @Directive({ selector: '[mepBusy]' })
  class NgBusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  const aptrinsicStub = <any>{
    aptrinsicTrack(e, o) { },
    DU_FileType: '',
    DU_InvalidFileType: ''
  };

  const routes: Routes = [
    { path: 'ticksheet', component: FakeComponent },
    { path: 'takeoff', component: FakeComponent }
  ];

  beforeEach(async(() => {
    const loggerConfig: LoggerConfig = <any>{};
    const logsFacade: LogsFacade = <any>{};

    const stateServiceStub = {
      selectedEstimateId$: EMPTY,
      clearToken: () => { },
      selectedEstimate$: of({}),
      accessToken$: of('accessToken'),
      enableMultiselection: of(true),
      enableReordering: of(true),
      userId$: of("dummyUserId"),
      featureServerlessConversion$: of(false),
      enableNewDrawingList: of(true),
      featureNewApplicationNavigation$: EMPTY
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: Store,
          useValue: {
            select() {
              return of();
            },
            dispatch() { }
          }
        },
        { provide: DrawingsDataAccessConfig, useValue: {} },
        {
          provide: DrawingsFacade,
          useValue: {
            loaded$: of(),
            allDrawings$: of(),
            convertingDrawings$: of(),
            selectedDrawingIds$: of(),
            clearSelectedDrawingIds: () => of(),
            uploadDrawingBatch: () => of(),
            queryDrawings: () => of()
          }
        },
        //these are referenced in MepFeatureService which inject MepFeatureConfigService
        { provide: LoggerConfig, useFactory: () => loggerConfig },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        {
          provide: DrawingsNavigationService,
          useValue: {
            menuEstimateSetupItems$: of([]),
            menuItems$: of([])
          }
        }
      ],
      declarations: [
        DrawingComponent,
        FileUploadStubComponent,
        FileUploadServerlessStubComponent,
        DrawingListStubComponent,
        DxButtonStubComponent,
        NgBusyStubDirective,
        RouterLinkDirectiveStub,
        DrawingListActionsComponent
      ],
      imports: [RouterTestingModule.withRoutes(routes), HttpClientTestingModule, TranslocoTestingModule]
    })
      .overrideComponent(DrawingComponent, { set: { changeDetection: ChangeDetectionStrategy.Default } })
      .compileComponents();
  }));

  describe('drawings$', () => {
    it('should provide an observable that contains a list of drawings and currently converting drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>(
        of([{ id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }])
      );

      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }
        ]
      ]);
    });

    it('should filter out non physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>(
        of([
          { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-3', isConverting: false, isDigitalDrawing: false }
        ])
      );
      drawingsFacade.convertingDrawings$ = <any>(
        of([{ id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }])
      );

      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }
        ]
      ]);
    });

    it('should always provide the same drawings observable', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      const drawingsA = fixture.componentInstance.drawings$;
      const drawingsB = fixture.componentInstance.drawings$;

      expect(drawingsA === drawingsB).toBeTruthy();
    });
  });

  describe('showContinueWithoutDrawings$', () => {
    it('should return true if there are no drawings loaded and no drawings currently uploading', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.showContinueWithoutDrawings$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([true]);
    });

    it('should return false if there are drawings loaded', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.showContinueWithoutDrawings$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });

    it('should return false if there are drawings currently uploading', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      fixture.componentInstance.uploadingDrawings$.next(1);

      const emissions = [];
      fixture.componentInstance.showContinueWithoutDrawings$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });
  });

  describe('serverlessConversionFeatureFlag', () => {
    it('should call uploadDrawingBatch on facade', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const uploadDrawingBatchSpy = spyOn(drawingsFacade, "uploadDrawingBatch");
      fixture.detectChanges();

      const eventUploadRequest = {
        convertTo: "pdf",
        files: [],
        estimateId: "dummy-estimate-id"
      };
      fixture.componentInstance.requestUpload(eventUploadRequest);

      expect(uploadDrawingBatchSpy).toHaveBeenCalledTimes(1);
    });

    it('should call queryDrawings on facade', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const queryDrawingsSpy = spyOn(drawingsFacade, "queryDrawings");
      fixture.detectChanges();

      const event = {
        conversionId: "dummy-conversion-id",
        estimateId: "dummy-estimate-id"
      };
      fixture.componentInstance.queryUpload(event);

      expect(queryDrawingsSpy).toHaveBeenCalledTimes(1);
    });
  })

  describe('serverlessConversionFeatureFlag template', () => {

    it('should bind the serverless file upload component httpHeaders property', () => {
      const stateService = TestBed.inject(StateService);
      stateService.accessToken$ = of('-accessToken-');
      stateService.featureServerlessConversion$ = of(true);
      stateService.enableNewDrawingList$ = of(true);

      const testfixture = TestBed.createComponent(DrawingComponent);
      testfixture.detectChanges();
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadServerlessStubComponent))
        .map(e => e.injector.get(FileUploadServerlessStubComponent))[0];

      expect(uploadComponentStub).toBeDefined();
      expect(uploadComponentStub.httpHeaders).toEqual({ Authorization: 'Bearer -accessToken-' });
    });
  })

  describe('template', () => {
    it('should bind the drawings list drawings property with a collection of drawings and currently coverting drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-id-1', isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>of([{ id: 'drawing-id-2', isDigitalDrawing: true }]);
      const stateService = TestBed.inject(StateService);
      stateService.enableNewDrawingList$ = of(false);

      const testfixture = TestBed.createComponent(DrawingComponent);
      testfixture.componentInstance.enableNewDrawingList$ = of(true);
      testfixture.componentInstance.drawingFeatureSwitch = false;
      testfixture.detectChanges();
      const listComponentStub = testfixture.debugElement
        .queryAll(By.directive(DrawingListStubComponent))
        .map(e => e.injector.get(DrawingListStubComponent))[0];

      expect(listComponentStub.drawings).toEqual(
        jasmine.arrayContaining(<any[]>[
          { id: 'drawing-id-1', isDigitalDrawing: true },
          { id: 'drawing-id-2', isDigitalDrawing: true }
        ])
      );
    });

    it('should bind the upload component httpHeaders property', () => {
      const stateService = TestBed.inject(StateService);
      stateService.accessToken$ = of('-accessToken-');
      stateService.featureServerlessConversion$ = of(false);

      const testfixture = TestBed.createComponent(DrawingComponent);
      stateService.enableNewDrawingList$ = of(true);
      testfixture.componentInstance.enableNewDrawingList$ = of(true);
      testfixture.componentInstance.drawingFeatureSwitch = false;
      testfixture.detectChanges();
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadStubComponent))
        .map(e => e.injector.get(FileUploadStubComponent))[0];

      expect(uploadComponentStub.httpHeaders).toEqual({ Authorization: 'Bearer -accessToken-' });
    });

    it('showSelectSystems$ should return false if there are no digital drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);

      const testFixture = TestBed.createComponent(DrawingComponent);
      testFixture.detectChanges();
      const component = testFixture.componentInstance;

      const emissions = [];
      component.showSelectSystems$.subscribe(v => emissions.push(v));

      expect(emissions[0]).toEqual(false);
    });

    it('showSelectSystems$ should return true if there are digital drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ isDigitalDrawing: true }]);

      const testFixture = TestBed.createComponent(DrawingComponent);
      testFixture.detectChanges();
      const component = testFixture.componentInstance;

      const emissions = [];
      component.showSelectSystems$.subscribe(v => emissions.push(v));

      expect(emissions[0]).toEqual(true);
    });

    it('should bind the file upload components upload url property with an upload url based on the drawings URI', () => {
      const configStub = TestBed.inject(DrawingsDataAccessConfig);
      configStub.drawingsConvertURI = 'www.convert.com';

      const stateService = TestBed.inject(StateService);
      stateService.featureServerlessConversion$ = of(false);
      stateService.enableNewDrawingList$ = of(true);

      const testfixture = TestBed.createComponent(DrawingComponent);
      testfixture.detectChanges();

      testfixture.componentInstance.enableNewDrawingList$ = of(true);
      testfixture.componentInstance.drawingFeatureSwitch = false;
      testfixture.detectChanges();
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadStubComponent))
        .map(e => e.injector.get(FileUploadStubComponent))[0];

      expect(uploadComponentStub.uploadUrl).toEqual('www.convert.com/convert');
    });

    it('should show a busy indicator when drawings are loading', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{}]);
      drawingsFacade.loaded$ = of(false);
      const stateService = TestBed.inject(StateService);
      stateService.enableNewDrawingList$ = of(true);

      const testfixture = TestBed.createComponent(DrawingComponent);
      testfixture.detectChanges();
      testfixture.componentInstance.enableNewDrawingList$ = of(true);
      testfixture.componentInstance.drawingFeatureSwitch = false;

      const busyStub: NgBusyStubDirective = testfixture.debugElement
        .queryAll(By.directive(NgBusyStubDirective))
        .map(e => e.injector.get(NgBusyStubDirective))[0];
      expect(busyStub.mepBusy).toBe(true);
    });

    it('should disable the busy indicator when drawings have loaded', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const stateService = TestBed.inject(StateService);
      stateService.enableNewDrawingList$ = of(true);
      drawingsFacade.allDrawings$ = <any>of([{}]);
      drawingsFacade.loaded$ = of(true);
      const testfixture = TestBed.createComponent(DrawingComponent);
      testfixture.detectChanges(); // Activates subscriptions.
      testfixture.componentInstance.enableNewDrawingList$ = of(true);
      testfixture.componentInstance.drawingFeatureSwitch = false;
      const busyStub: NgBusyStubDirective = testfixture.debugElement
        .queryAll(By.directive(NgBusyStubDirective))
        .map(e => e.injector.get(NgBusyStubDirective))[0];

      expect(busyStub.mepBusy).toBe(false);
    });

    it('should show the option to continue without drawings if there have been no drawings loaded or in conversion', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();
      fixture.componentInstance.showContinueWithoutDrawings$ = of(true);
      fixture.componentInstance.enableNewDrawingList$ = of(true);
      fixture.componentInstance.drawingFeatureSwitch = false;
      fixture.detectChanges();
      const nodrawings = fixture.debugElement.query(By.css('#no-drawings-card'));
      expect(nodrawings).not.toBeNull();
    });

    it('should NOT show the option to continue if there have been drawings loaded or currently in conversion', () => {
      const fixture = TestBed.createComponent(DrawingComponent);

      fixture.detectChanges();
      fixture.componentInstance.showContinueWithoutDrawings$ = of(false);
      fixture.detectChanges();

      const nodrawings = fixture.debugElement.query(By.css('#no-drawings-card'));
      expect(nodrawings).toBeNull();
    });
  });

  describe('fileUploadStarted', () => {
    it('should increment the number of currently uploading files by 1', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.componentInstance.uploadingDrawings$.next(0);
      fixture.componentInstance.fileUploadStarted();

      fixture.componentInstance.uploadingDrawings$.subscribe(result => expect(result).toBe(1));
    });
  });

  describe('onDeleteDrawing', () => {
    it('should set the hasUploadedFile property as false ', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.componentInstance.hasUploadedFile = true;
      fixture.componentInstance.onDeleteDrawing();

      expect(fixture.componentInstance.hasUploadedFile).toBe(false);
    });
  });

  describe('fileUploadInvalidType', () => {
    it('should call aptrinsicTrack on invalid upload', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      fixture.componentInstance.fileUploadInvalidType(<any>{ fileType: '.png' });

      expect(aptrinsicSpy).toHaveBeenCalled();
    });
  });

  describe('fileUploadComplete', () => {
    it('should call convertDrawing on facade with correct params', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('estimate-1');
      stateService.userId$ = of('user-1');

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.convertDrawing = jasmine.createSpy('convertDrawing');
      const fixture = TestBed.createComponent(DrawingComponent);

      fixture.componentInstance.fileUploadComplete({
        response: { convertId: 'convert Id' },
        file: <any>{ name: 'filename.pdf' }
      });

      expect(drawingsFacade.convertDrawing).toHaveBeenCalledWith('convert Id', 'filename.pdf', 'estimate-1', 'user-1');
    });
  });

  describe('fileUploadError', () => {
    it('should call clearToken to store if event status is 401', () => {
      const fixture = TestBed.createComponent(DrawingComponent);

      const stateService: StateService = TestBed.inject(StateService);
      const sessionSpy = spyOn(stateService, "clearToken");

      fixture.componentInstance.fileUploadError(<any>{ httpStatus: 401 });

      expect(sessionSpy).toHaveBeenCalled();
    });

    it('should NOT dispatch ClearToken to store if event status is NOT 401', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const fixture = TestBed.createComponent(DrawingComponent);

      fixture.componentInstance.fileUploadError(<any>{ httpStatus: 500 });

      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should decrement the number of currently uploading items', () => {
      const fixture = TestBed.createComponent(DrawingComponent);

      fixture.componentInstance.uploadingDrawings$.next(1);
      fixture.componentInstance.fileUploadError(<any>{ httpStatus: 500 });

      fixture.componentInstance.uploadingDrawings$.subscribe(result => expect(result).toBe(0));
    });
  });

  describe('fileAborted', () => {
    it('should decrement the number of currently uploading items', () => {
      const fixture = TestBed.createComponent(DrawingComponent);

      fixture.componentInstance.uploadingDrawings$.next(1);
      fixture.componentInstance.fileUploadAborted();

      fixture.componentInstance.uploadingDrawings$.subscribe(result => expect(result).toBe(0));
    });
  });

  describe('Next: Begin Takeoff', () => {
    it('should navigate to the location specified by the navigation service for Takeoff ("/takeoff") menu item.', fakeAsync(() => {
      const navService: DrawingsNavigationService = TestBed.inject(DrawingsNavigationService);
      navService.menuItems$ = of([<any>{ text: 'Takeoff menu item', link: '/takeoff' }]);
      navService.hideSystems$ = of(true);
      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      const linkElement = fixture.debugElement.query(By.css('#nextTakeOffButton'));
      linkElement.nativeElement.click();
      const stub = linkElement.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/takeoff']);
    }));

    it('should navigate to the location specified by the navigation service for Takeoff ("/ticksheet") menu item.', fakeAsync(() => {
      const navService: DrawingsNavigationService = TestBed.inject(DrawingsNavigationService);
      navService.menuItems$ = of([<any>{ text: 'Ticksheet menu item', link: '/ticksheet' }]);
      navService.hideSystems$ = of(true);
      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      const linkElement = fixture.debugElement.query(By.css('#nextTakeOffButton'));
      linkElement.nativeElement.click();
      const stub = linkElement.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/ticksheet']);
    }));
  });

  describe('Cancel Drawing-List-Actions', () => {
    it('selectedDrawingIds$ should return true if there are selected drawing ids', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawingIds$ = <any>of(['abc-1234']);
      const testFixture = TestBed.createComponent(DrawingComponent);
      testFixture.detectChanges();
      const component = testFixture.componentInstance;
      const emissions = [];
      component.canShowDrawingActionPanel$.subscribe(v => emissions.push(v));
      expect(emissions[0]).toEqual(true);
    });

    it('should call oncancelDrawingListPanel', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();
      fixture.componentInstance.oncancelDrawingListPanel();
      expect(fixture.componentInstance.oncancelDrawingListPanel).toBeTruthy();
    });
  });

  it('should call onSwitchDrawingPage', () => {
    const fixture = TestBed.createComponent(DrawingComponent);
    const component = fixture.componentInstance;

    const event = <any>{
      value: true
    };
    component.onSwitchDrawingPage(event);
    fixture.detectChanges();
    expect(fixture.componentInstance.drawingFeatureSwitch).toBeTruthy();
  });

});
