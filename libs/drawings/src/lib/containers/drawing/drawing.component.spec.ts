import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input, Injectable } from '@angular/core';
import { of } from 'rxjs/internal/observable/of';
import { Store } from '@ngrx/store';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { AuthState } from '@hcworkspace/authenticate';

@Component({ selector: 'mep-file-upload', template: '' })
class FileUploadStubComponent {
  @Input() url: string;
  @Input() headers;
}

@Component({ selector: 'mep-drawings-list', template: '' })
class FakeDrawingListComponent {
  @Input() data: undefined;
}

describe('DrawingComponent', () => {
  let component: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let loadAllSpy: jasmine.Spy;
  let drawingsObsSpy: jasmine.Spy;
  let storeStub: Store<{ auth: AuthState }> = <any>{ select() { return of('sessionToken'); } };
  let selectSpy: jasmine.Spy;

  beforeEach(async(() => {
    selectSpy = spyOn(storeStub, 'select').and.callThrough();
    const drawingFacade = jasmine.createSpyObj<DrawingsFacade>('DrawingFacade', ['loadAll']);

    TestBed.configureTestingModule({
      providers: [
        { provide: Store, useValue: storeStub },
        { provide: DrawingsConfig, useValue: { drawingsURI: 'www.test.com' } },
        { provide: DrawingsFacade, useValue: drawingFacade }
      ],
      declarations: [ DrawingComponent, FileUploadStubComponent, FakeDrawingListComponent ]
    }).compileComponents();
    loadAllSpy = drawingFacade.loadAll.and.returnValue(of([]));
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
  
    it('should request to load all drawings on initialisation', () => {
      expect(loadAllSpy.calls.any()).toBe(true, 'loadAll called');
    });
  });
});
