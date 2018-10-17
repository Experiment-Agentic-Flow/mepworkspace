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
    @Input() url: string;
    @Input() headers;
  }

  @Component({ selector: 'mep-drawings-list', template: '' })
  class DrawingListStubComponent {
    @Input() drawings: Drawing[];
  }
 
  let component: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let storeStub: Store<{ auth: AuthState }> = <any>{ select() { return of('sessionToken'); }, dispatch() {} };
  let drawingFacadeStub: DrawingsFacade = <any>{
    get allDrawings$() { return of([{}]); },
    loadAll() { console.log("called mock") },
    convertDrawing() {}
  };
  let selectSpy: jasmine.Spy;
  let dispatchSpy: jasmine.Spy;
  let loadAllSpy: jasmine.Spy;
  let convertDrawingSpy: jasmine.Spy;
  
  beforeEach(async(() => {
    selectSpy = spyOn(storeStub, 'select').and.callThrough();
    dispatchSpy = spyOn(storeStub, 'dispatch');
    loadAllSpy = spyOn(drawingFacadeStub, 'loadAll');
    convertDrawingSpy = spyOn(drawingFacadeStub, 'convertDrawing');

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
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should assign upload url from settings.', () => {
      expect(component.uploadUrl).toBe('www.test.com/conversion/convert/upload');
    });
  
    it('should assign headers observable.', () => {
      component.headers$.subscribe(v => {
        expect(v).toEqual({ Authorization: 'Bearer sessionToken' });
      });
    });
  
    it('should select access token from the store.', () => {
      let selector = selectSpy.calls.mostRecent().args[0];
  
      let result = selector({ auth: { accessToken: '-accessToken-' } });
  
      expect(result).toBe('-accessToken-');
    });
  
    it('should assign the drawings observable', () => {
      component.drawings$.subscribe(drawings => {
        expect(drawings.length).toEqual(1);
      });
    });
  });
  
  describe('onInit', () => {
    it('should request to load all drawings', () => {
      expect(loadAllSpy.calls.count()).toBe(1, 'loadAll called');
    });
  });

  describe('template', () => {
    it('should bind the drawing list data property with a list of drawings', () => {
      var listComponent = fixture.debugElement
        .queryAll(By.directive(DrawingListStubComponent))
        .map(e => e.injector.get(DrawingListStubComponent))[0];

      component.drawings$ = of(<any>[{}]);
      fixture.detectChanges();

      expect(listComponent.drawings.length).toEqual(1);
    });
  });

  describe('fileUploadComplete', () => {
    it('should call convertDrawing on facade with correct params', () => {
      component.fileUploadComplete({ response: { drawingId: 'drawing-id-ajr' }, file: <any>{ name: 'filename.pdf' }});
      expect(convertDrawingSpy).toHaveBeenCalledWith('drawing-id-ajr', 'filename.pdf');
    });
  });

  describe('fileUploadError', () => {
    it('should dispatch ClearToken to store if event status is 401', () => {
      component.fileUploadError(<any>{ status: 401 });
      expect(dispatchSpy).toHaveBeenCalledWith(jasmine.any(ClearToken));
    });

    it('should NOT dispatch ClearToken to store if event status is NOT 401', () => {
      component.fileUploadError(<any>{ status: 403 });
      expect(dispatchSpy).not.toHaveBeenCalled();
    });
  });
});
