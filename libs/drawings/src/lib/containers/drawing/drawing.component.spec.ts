import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input, Output, EventEmitter, Directive } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { AuthState, ClearToken } from '@hcworkspace/authenticate';
import { of, Observable } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Drawing } from '../../models/drawing-model';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';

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

  @Directive({ selector: '[ngBusy]' })
  class NgBusyStubDirective {
    @Input() ngBusy;
  }

  let subject: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  let drawingFacadeStub: DrawingsFacade;
  let configStub: DrawingsConfig;

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {} };
    configStub = <any>{ get drawingsURI() { return 'www.test.com';} };

    drawingFacadeStub = <any> {
      get allDrawings$() { return of();},
      get drawingLoadTimes$() { return of();},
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

  describe('loadDrawingsBusy', () => {
    it('should close the subscription if drawings have been loaded in the last 5 mins for the estimate', () => {
      spyOn(storeStub, 'select').and.returnValue(hot('a', { a: 'estimate-id' }));
      spyOnProperty(drawingFacadeStub, 'allDrawings$')
        .and.returnValue(hot('a', { a: [{}] }));
      spyOnProperty(drawingFacadeStub, 'drawingLoadTimes$')
        .and.returnValue(hot('a', { a: { 'estimate-id': new Date(2001, 1, 1) } }));

      jasmine.clock().mockDate(new Date(2001, 1, 1, 0, 1));
      const subject = TestBed.createComponent(DrawingComponent).componentInstance;
      getTestScheduler().flush();

      expect(subject.loadDrawingsBusy.closed).toBe(true);    
    });

    it('should NOT close the subscription if drawings have NOT been loaded in the last 5 mins for the estimate', () => {
      spyOn(storeStub, 'select').and.returnValue(hot('a', { a: 'estimate-id' }));
      spyOnProperty(drawingFacadeStub, 'allDrawings$')
       .and.returnValue(hot('a', { a: [{}] }));
      spyOnProperty(drawingFacadeStub, 'drawingLoadTimes$')
        .and.returnValue(hot('a', { a: { 'estimate-id': new Date(2001, 1, 1) } }));

      jasmine.clock().mockDate(new Date(2001, 1, 1, 0, 7));
      const subject = TestBed.createComponent(DrawingComponent).componentInstance;
      getTestScheduler().flush();

      expect(subject.loadDrawingsBusy.closed).toBe(false);    
    });

    it('should NOT close the subscription if drawings have never been loaded for the estimate', () => {
      spyOn(storeStub, 'select').and.returnValue(hot('a', { a: 'estimate-id' }));
      spyOnProperty(drawingFacadeStub, 'allDrawings$')
       .and.returnValue(hot('a', { a: [{}] }));
      spyOnProperty(drawingFacadeStub, 'drawingLoadTimes$')
        .and.returnValue(hot('a', { a: { } }));

      jasmine.clock().mockDate(new Date(2001, 1, 1, 0, 7));
      const subject = TestBed.createComponent(DrawingComponent).componentInstance;
      getTestScheduler().flush();

      expect(subject.loadDrawingsBusy.closed).toBe(false);    
    });

    it('should close the subscription if there are no drawings and a load has happened in the last 30s', () => {
      spyOn(storeStub, 'select').and.returnValue(hot('a', { a: 'estimate-id' }));
      spyOnProperty(drawingFacadeStub, 'allDrawings$')
        .and.returnValue(hot('a', { a: [] }));
      spyOnProperty(drawingFacadeStub, 'drawingLoadTimes$')
        .and.returnValue(hot('a', { a: { 'estimate-id': new Date(2001, 1, 1) } }));

      jasmine.clock().mockDate(new Date(2001, 1, 1, 0, 0, 20));
      const subject = TestBed.createComponent(DrawingComponent).componentInstance;
      getTestScheduler().flush();

      expect(subject.loadDrawingsBusy.closed).toBe(true);    
    });

    it('should NOT close the subscription if there are no drawings and a load has NOT happened in the last 30s', () => {
      spyOn(storeStub, 'select').and.returnValue(hot('a', { a: 'estimate-id' }));
      spyOnProperty(drawingFacadeStub, 'allDrawings$')
        .and.returnValue(hot('a', { a: [] }));
      spyOnProperty(drawingFacadeStub, 'drawingLoadTimes$')
        .and.returnValue(hot('a', { a: { 'estimate-id': new Date(2001, 1, 1) } }));

      jasmine.clock().mockDate(new Date(2001, 1, 1, 0, 1));
      const subject = TestBed.createComponent(DrawingComponent).componentInstance;
      getTestScheduler().flush();

      expect(subject.loadDrawingsBusy.closed).toBe(false);    
    });
  });

  describe('drawings$', () => {
    it('should provide an observable that contains a list of drawings and currently converting drawings', () => {
      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of([{ id: 'drawing-id-1', isConverting: false}]));
      spyOnProperty(drawingFacadeStub, 'convertingDrawings$').and.returnValue(of([{ id: 'drawing-id-2', isConverting: true}]));

      subject.drawings$.subscribe((drawings) => {
        expect(drawings[0].id).toEqual('drawing-id-1');
        expect(drawings[1].id).toEqual('drawing-id-2');
      });
    })

    it('should always provide the same drawings observable', () => {
      const drawingsA = subject.drawings$;
      const drawingsB = subject.drawings$;

      expect(drawingsA === drawingsB).toBeTruthy();
    });
  });

  describe('onInit', () => {
    it('should request drawings to be loaded when initialised.', () => {
       // Need to setup the spy and then construct the component locally otherwise we would miss the call.
      const loadAllSpy = spyOn(drawingFacadeStub, 'loadAll');

      const testfixture = TestBed.createComponent(DrawingComponent);
      subject = testfixture.componentInstance;
      testfixture.detectChanges();

      expect(loadAllSpy).toHaveBeenCalled();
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

      spyOnProperty(configStub, 'drawingsURI').and.returnValue('www.upload.com')

      const testfixture = TestBed.createComponent(DrawingComponent);
      const uploadComponentStub = testfixture.debugElement
        .queryAll(By.directive(FileUploadStubComponent))
        .map(e => e.injector.get(FileUploadStubComponent))[0];

      testfixture.detectChanges();

      expect(uploadComponentStub.uploadUrl).toEqual('www.upload.com/conversion/convert/upload');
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
  });

  describe('fileUploadComplete', () => {
    it('should call convertDrawing on facade with correct params', () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const convertDrawingSpy = spyOn(facadeStub, 'convertDrawing');

      subject.fileUploadComplete({ response: { drawingId: 'drawing-id-ajr' }, file: <any>{ name: 'filename.pdf' }});

      expect(convertDrawingSpy).toHaveBeenCalledWith('drawing-id-ajr', 'filename.pdf');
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
  });
});
