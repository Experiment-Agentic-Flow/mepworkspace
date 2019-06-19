import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input, Output, EventEmitter, Directive } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { AuthState, ClearToken } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Drawing } from '../../models/drawing-model';
import { hot, getTestScheduler } from 'jasmine-marbles';

describe('DrawingComponent', () => {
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
  }

  @Directive({ selector: '[mepBusy]' })
  class NgBusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let subject: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  let drawingFacadeStub: DrawingsFacade;
  
  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {} };
    const configStub = <any>{ get drawingsURI() { return 'www.test.com'; }, get drawingsConvertURI() { return 'www.test.com' }};

    drawingFacadeStub = <any> {
      get loaded$() { return of(true); },
      get allDrawings$() { return of();},
      get convertingDrawings$() { return of();},
      loadAll() { },
      convertDrawing() {},
      editDrawingName() {}
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: DrawingsConfig, useFactory: () => configStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub }
      ],
      declarations: [DrawingComponent, FileUploadStubComponent, DrawingListStubComponent,
        DxButtonStubComponent, NgBusyStubDirective]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  describe('drawings$', () => {
    it('should provide an observable that contains a list of drawings and currently converting drawings', () => {
      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of([{ id: 'drawing-id-1', isConverting: false }]));
      spyOnProperty(drawingFacadeStub, 'convertingDrawings$').and.returnValue(of([{ id: 'drawing-id-2', isConverting: true }]));

      subject.drawings$.subscribe((drawings) => {
        expect(drawings[0].id).toEqual('drawing-id-1');
        expect(drawings[1].id).toEqual('drawing-id-2');
      });
    });

    it('should always provide the same drawings observable', () => {
      const drawingsA = subject.drawings$;
      const drawingsB = subject.drawings$;

      expect(drawingsA === drawingsB).toBeTruthy();
    });
  });

  describe('showContinueWithoutDrawings$', () => {


    it('should return true if there are no drawings loaded and no drawings currently uploading', () => {

      spyOnProperty(subject, 'drawings$').and.returnValue(of([]));
      spyOn(subject, 'uploadingDrawings$').and.returnValue(of(0));
      
      subject.showContinueWithoutDrawings$.subscribe(result => expect(result).toBeTruthy());

    });

    it('should return false if there are drawings loaded', () => {

      spyOnProperty(subject, 'drawings$').and.returnValue(of(['drawing']));
      spyOn(subject, 'uploadingDrawings$').and.returnValue(of(0));

      subject.showContinueWithoutDrawings$.subscribe(result => expect(result).toBeFalsy());

    });

    it('should return false if there are drawings currently uploading', () => {

      spyOnProperty(subject, 'drawings$').and.returnValue(of([]));
      spyOn(subject, 'uploadingDrawings$').and.returnValue(of(1));

      subject.showContinueWithoutDrawings$.subscribe(result => expect(result).toBeFalsy());
    });
  });

  describe('template', () => {
    it('should bind the drawings list drawings property with a collection of drawings and currently coverting drawings', () => {

      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of(<any>['drawing-id-1']));
      spyOnProperty(drawingFacadeStub, 'convertingDrawings$').and.returnValue(of(<any>['drawing-id-2']));

      const testfixture = TestBed.createComponent(DrawingComponent);
      const listComponentStub = testfixture.debugElement
        .queryAll(By.directive(DrawingListStubComponent))
        .map(e => e.injector.get(DrawingListStubComponent))[0];

      testfixture.detectChanges();

      expect(listComponentStub.drawings).toEqual(jasmine.arrayContaining(<any[]>['drawing-id-1', 'drawing-id-2']));
    });

    it('should bind the upload component httpHeaders property', () => {

      const configStub = TestBed.get(DrawingsConfig);
      spyOn(storeStub, 'select').and.callFake((selector) => {
        if(selector === configStub.getSelectedEstimateId) {
          return of('estimate-id')
        }
        else {
          return of(selector({ auth: { accessToken: '-accessToken-' } }));
        }
      });

      const testfixture = TestBed.createComponent(DrawingComponent);
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadStubComponent))
        .map(e => e.injector.get(FileUploadStubComponent))[0];

      testfixture.detectChanges();

      expect(uploadComponentStub.httpHeaders).toEqual({ Authorization: 'Bearer -accessToken-' });
    });

    it('should bind the file upload components upload url property with an upload url based on the drawings URI', () => {

      const configStub = TestBed.get(DrawingsConfig);
      spyOnProperty(configStub, 'drawingsConvertURI').and.returnValue('www.convert.com')

      const testfixture = TestBed.createComponent(DrawingComponent);
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadStubComponent))
        .map(e => e.injector.get(FileUploadStubComponent))[0];

      testfixture.detectChanges();

      expect(uploadComponentStub.uploadUrl).toEqual('www.convert.com/convert');
    });

    it('should disable the select systems buttons when there are no uploaded drawings', () => {
      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of([]));

      const testfixture = TestBed.createComponent(DrawingComponent);
      const dxButtonStub: DxButtonStubComponent = testfixture.debugElement
        .queryAll(By.directive(DxButtonStubComponent))
        .map(e => e.injector.get(DxButtonStubComponent))[0];

      testfixture.detectChanges();

      expect(dxButtonStub.disabled).toBe(true);
    });

    it('should enable the select systems buttons when drawings have been uploaded', () => {

      // Need to create component locally so we can control the value emitted by the observable
      // being subscribed to in the template.
      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of([{}]));
      const testfixture = TestBed.createComponent(DrawingComponent);
      const dxButtonStub: DxButtonStubComponent = testfixture.debugElement
        .queryAll(By.directive(DxButtonStubComponent))
        .map(e => e.injector.get(DxButtonStubComponent))[0];


      testfixture.detectChanges(); // Activates subscriptions.

      expect(dxButtonStub.disabled).toBe(false);
    });

    it('should show a busy indicator when drawings are being loading', () => {

      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of([{}]));
      spyOnProperty(drawingFacadeStub, 'loaded$').and.returnValue(of(false));

      const testfixture = TestBed.createComponent(DrawingComponent);
      
      const busyStub: NgBusyStubDirective = testfixture.debugElement
        .queryAll(By.directive(NgBusyStubDirective))
        .map(e => e.injector.get(NgBusyStubDirective))[0];

      testfixture.detectChanges(); // Activates subscriptions.
  
      expect(busyStub.mepBusy).toBe(true);
    });

    it('should disable the busy indicator when drawings have loaded', () => {

      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of([{}]));
      spyOnProperty(drawingFacadeStub, 'loaded$').and.returnValue(of(true));

      const testfixture = TestBed.createComponent(DrawingComponent);
      
      const busyStub: NgBusyStubDirective = testfixture.debugElement
        .queryAll(By.directive(NgBusyStubDirective))
        .map(e => e.injector.get(NgBusyStubDirective))[0];

      testfixture.detectChanges(); // Activates subscriptions.

      expect(busyStub.mepBusy).toBe(false);
    });

    it('should show the option to continue without drawings if there have been no drawings loaded or in conversion', () => {


      subject.showContinueWithoutDrawings$ = of(true);

      fixture.detectChanges();

      const nodrawings = fixture.debugElement.query(By.css('#no-drawings'));
      expect(nodrawings).toBeDefined();

    });

    it('should NOT show the option to continue if there have been drawings loaded or currently in conversion', () => {
      subject.showContinueWithoutDrawings$ = of(false);

      fixture.detectChanges();

      const nodrawings = fixture.debugElement.query(By.css('#no-drawings'));
      expect(nodrawings).toBeNull();
    });

  });

  describe('fileUploadStarted', () => {

    it('should increment the number of currently uploading files by 1', () => {

      subject.uploadingDrawings$.next(0);
      subject.fileUploadStarted();

      subject.uploadingDrawings$.subscribe(result => expect(result).toBe(1));

    });
  });
  
  describe('fileUploadComplete', () => {
    it('should call convertDrawing on facade with correct params', () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const convertDrawingSpy = spyOn(facadeStub, 'convertDrawing');

      subject.fileUploadComplete({ response: { convertId: 'convert Id' }, file: <any>{ name: 'filename.pdf' }});

      expect(convertDrawingSpy).toHaveBeenCalledWith('convert Id', 'filename.pdf');
    });

  });

  describe('fileUploadError', () => {
    it('should dispatch ClearToken to store if event status is 401', () => {
      storeStub = TestBed.get(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      subject.fileUploadError(<any>{ httpStatus: 401 });

      expect(dispatchSpy).toHaveBeenCalledWith(jasmine.any(ClearToken));
    });

    it('should NOT dispatch ClearToken to store if event status is NOT 401', () => {
      storeStub = TestBed.get(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      subject.fileUploadError(<any>{ httpStatus: 500 });

      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should decrement the number of currently uploading items', () => {

      subject.uploadingDrawings$.next(1);
      subject.fileUploadError(<any>{ httpStatus: 500 });

      subject.uploadingDrawings$.subscribe(result => expect(result).toBe(0));

    });

  });

  describe('fileAborted', () => {

    it('should decrement the number of currently uploading items', () => {

      subject.uploadingDrawings$.next(1);
      subject.fileUploadAborted();

      subject.uploadingDrawings$.subscribe(result => expect(result).toBe(0));

    });
  });



});
