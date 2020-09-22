import { async, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { Component, Input, Directive, ChangeDetectionStrategy, HostListener } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { ClearToken, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Drawing } from '../../models/drawing-model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { MepFeatureConfigService } from 'libs/mepfeature/src/lib/config/MepFeatureConfigService';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoggerConfig, LogsFacade } from '@hcworkspace/logger';
import { DrawingsNavigationService } from '@hcworkspace/drawings';
import { clickButton } from 'libs/test-helpers';
import { Routes } from '@angular/router';

@Directive({
  selector: '[routerLink]'
})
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
  class FakeComponent {}

  @Component({ selector: 'mep-file-upload', template: '' })
  class FileUploadStubComponent {
    @Input() uploadUrl: string;
    @Input() httpHeaders: { Authorization: string };
  }

  @Component({ selector: 'mep-drawings-list', template: '' })
  class DrawingListStubComponent {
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
    aptrinsicTrack(e, o) {},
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

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: Store,
          useValue: {
            select() {
              return of();
            },
            dispatch() {}
          }
        },
        { provide: DrawingsConfig, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        {
          provide: DrawingsFacade,
          useValue: {
            loaded$: of(),
            allDrawings$: of(),
            convertingDrawings$: of()
          }
        },
        //these are referenced in MepFeatureService which inject MepFeatureConfigService
        { provide: LoggerConfig, useFactory: () => loggerConfig },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: LicenseFacade, useValue: {} },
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
        DrawingListStubComponent,
        DxButtonStubComponent,
        NgBusyStubDirective,
        RouterLinkDirectiveStub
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

  describe('template', () => {
    it('should bind the drawings list drawings property with a collection of drawings and currently coverting drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-id-1', isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>of([{ id: 'drawing-id-2', isDigitalDrawing: true }]);

      const testfixture = TestBed.createComponent(DrawingComponent);
      const listComponentStub = testfixture.debugElement
        .queryAll(By.directive(DrawingListStubComponent))
        .map(e => e.injector.get(DrawingListStubComponent))[0];

      testfixture.detectChanges();

      expect(listComponentStub.drawings).toEqual(
        jasmine.arrayContaining(<any[]>[
          { id: 'drawing-id-1', isDigitalDrawing: true },
          { id: 'drawing-id-2', isDigitalDrawing: true }
        ])
      );
    });

    it('should bind the upload component httpHeaders property', () => {
      const store = TestBed.inject(Store);
      store.select = () => of('-accessToken-');

      const testfixture = TestBed.createComponent(DrawingComponent);
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadStubComponent))
        .map(e => e.injector.get(FileUploadStubComponent))[0];

      testfixture.detectChanges();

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
      const configStub = TestBed.inject(DrawingsConfig);
      configStub.drawingsConvertURI = 'www.convert.com';

      const testfixture = TestBed.createComponent(DrawingComponent);
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadStubComponent))
        .map(e => e.injector.get(FileUploadStubComponent))[0];

      testfixture.detectChanges();

      expect(uploadComponentStub.uploadUrl).toEqual('www.convert.com/convert');
    });

    it('should show a busy indicator when drawings are loading', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{}]);
      drawingsFacade.loaded$ = of(false);

      const testfixture = TestBed.createComponent(DrawingComponent);

      const busyStub: NgBusyStubDirective = testfixture.debugElement
        .queryAll(By.directive(NgBusyStubDirective))
        .map(e => e.injector.get(NgBusyStubDirective))[0];

      testfixture.detectChanges(); // Activates subscriptions.

      expect(busyStub.mepBusy).toBe(true);
    });

    it('should disable the busy indicator when drawings have loaded', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{}]);
      drawingsFacade.loaded$ = of(true);

      const testfixture = TestBed.createComponent(DrawingComponent);

      const busyStub: NgBusyStubDirective = testfixture.debugElement
        .queryAll(By.directive(NgBusyStubDirective))
        .map(e => e.injector.get(NgBusyStubDirective))[0];

      testfixture.detectChanges(); // Activates subscriptions.

      expect(busyStub.mepBusy).toBe(false);
    });

    it('should show the option to continue without drawings if there have been no drawings loaded or in conversion', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();
      fixture.componentInstance.showContinueWithoutDrawings$ = of(true);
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

  describe('fileUploadInvalidType', () => {
    it('should call aptrinsicTrack on invalid upload', () => {
      const fixture = TestBed.createComponent(DrawingComponent);
      let aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      fixture.componentInstance.fileUploadInvalidType(<any>{ fileType: '.png' });

      expect(aptrinsicSpy).toHaveBeenCalled();
    });
  });

  describe('fileUploadComplete', () => {
    it('should call convertDrawing on facade with correct params', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.convertDrawing = jasmine.createSpy('convertDrawing');
      const fixture = TestBed.createComponent(DrawingComponent);

      fixture.componentInstance.fileUploadComplete({
        response: { convertId: 'convert Id' },
        file: <any>{ name: 'filename.pdf' }
      });

      expect(drawingsFacade.convertDrawing).toHaveBeenCalledWith('convert Id', 'filename.pdf');
    });
  });

  describe('fileUploadError', () => {
    it('should dispatch ClearToken to store if event status is 401', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const fixture = TestBed.createComponent(DrawingComponent);

      fixture.componentInstance.fileUploadError(<any>{ httpStatus: 401 });

      expect(dispatchSpy).toHaveBeenCalledWith(jasmine.any(ClearToken));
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

      clickButton(fixture, '#select-systems-button');

      const link = fixture.debugElement.query(By.css('#select-systems-button'));
      const stub = link.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/takeoff']);
    }));

    it('should navigate to the location specified by the navigation service for Takeoff ("/ticksheet") menu item.', fakeAsync(() => {
      const navService: DrawingsNavigationService = TestBed.inject(DrawingsNavigationService);
      navService.menuItems$ = of([<any>{ text: 'Ticksheet menu item', link: '/ticksheet' }]);
      navService.hideSystems$ = of(true);

      const fixture = TestBed.createComponent(DrawingComponent);
      fixture.detectChanges();

      clickButton(fixture, '#select-systems-button');
      const link = fixture.debugElement.query(By.css('#select-systems-button'));
      const stub = link.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/ticksheet']);
    }));
  });
});
