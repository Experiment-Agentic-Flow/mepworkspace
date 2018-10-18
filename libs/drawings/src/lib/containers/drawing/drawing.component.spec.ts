import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input, Injectable, Pipe, PipeTransform, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { AuthState, ClearToken } from '@hcworkspace/authenticate';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Drawing } from '../../+state/drawings.reducer';


describe('DrawingComponent', () => {
  @Component({ selector: 'mep-file-upload', template: '' })
  class FileUploadStubComponent {
    @Input() uploadUrl: string;
    @Input() httpHeaders;
  }

  @Component({ selector: 'mep-drawings-list', template: '' })
  class DrawingListStubComponent {
    @Input() drawings: Drawing[];
  }
 
  let subject: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  let drawingFacadeStub: DrawingsFacade;

  let selectSpy: jasmine.Spy;
  let dispatchSpy: jasmine.Spy;
  let loadAllSpy: jasmine.Spy;

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of('sessionToken'); }, dispatch() {} };
    drawingFacadeStub = <any> {
      allDrawings$: of([]),
      loadAll() { },
      convertDrawing() {}
    };

    selectSpy = spyOn(storeStub, 'select').and.callThrough();
    dispatchSpy = spyOn(storeStub, 'dispatch');
    loadAllSpy = spyOn(drawingFacadeStub, 'loadAll');

    TestBed.configureTestingModule({
      providers: [
        { provide: Store, useValue: storeStub },
        { provide: DrawingsConfig, useValue: { drawingsURI: 'www.test.com' } },
        { provide: DrawingsFacade, useValue: drawingFacadeStub }
      ],
      declarations: [DrawingComponent, FileUploadStubComponent, DrawingListStubComponent]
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

  describe('constructor', () => {
    it('should assign upload url from settings.', () => {
      expect(subject.uploadUrl).toBe('www.test.com/conversion/convert/upload');
    });
  
    it('should assign headers observable.', () => {
      subject.headers$.subscribe(v => {
        expect(v).toEqual({ Authorization: 'Bearer sessionToken' });
      });
    });
  
    it('should select access token from the store.', () => {
      const selector = selectSpy.calls.mostRecent().args[0];
  
      const result = selector({ auth: { accessToken: '-accessToken-' } });
  
      expect(result).toBe('-accessToken-');
    });
  
    it('should assign the drawings observable', () => {
      expect(subject.drawings$).toBeTruthy();
    });
  });
  
  describe('onInit', () => {
    it('should request drawings to be loaded when initialised', () => {
      expect(loadAllSpy).toHaveBeenCalled();
    });
  });

  describe('template', () => {
    it('should bind drawings to the drawings list drawings property', () => {
      const listComponentStub = fixture.debugElement
        .queryAll(By.directive(DrawingListStubComponent))
        .map(e => e.injector.get(DrawingListStubComponent))[0];

      subject.drawings$ = of(<any>['A']);
      fixture.detectChanges();

      expect(listComponentStub.drawings).toEqual(<any>['A']);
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
      subject.fileUploadError(<any>{ httpStatus: 401 });
      expect(dispatchSpy).toHaveBeenCalledWith(jasmine.any(ClearToken));
    });

    it('should NOT dispatch ClearToken to store if event status is NOT 401', () => {
      subject.fileUploadError(<any>{ httpStatus: 500 });
      expect(dispatchSpy).not.toHaveBeenCalled();
    });
  });
});
