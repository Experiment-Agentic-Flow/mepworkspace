import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input } from '@angular/core';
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

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {} };

    drawingFacadeStub = <any> {
      get allDrawings$() { return of([]);},
      loadAll() { },
      convertDrawing() {}
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: DrawingsConfig, useValue: { drawingsURI: 'www.test.com' } },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub }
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

  // describe('systemsButtonDisabled$', () => {
  //   it('should emit false when there are no drawing and true when there are drawings', ()=>{

  //     const loadAllSpy = spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of());
      
  //     const testfixture = TestBed.createComponent(DrawingComponent);
  //     subject = testfixture.componentInstance;
  //     testfixture.detectChanges();
      
  //     expect(loadAllSpy).toHaveBeenCalled();

  //   });
  // });

  describe('constructor', () => {
    it('should assign upload url from settings.', () => {
      expect(subject.uploadUrl).toBe('www.test.com/conversion/convert/upload');
    });
  
    it('should assign the headers observable that includes an auth header containing the access token from the store.', () => {
      // Need to setup the spy and then construct the component locally otherwise we would miss the call.
      spyOn(storeStub, 'select').and.callFake((selector) => {
        return of(selector({ auth: { accessToken: '-accessToken-' } }));
      });

      const testfixture = TestBed.createComponent(DrawingComponent);
      subject = testfixture.componentInstance;
      testfixture.detectChanges();

      subject.headers$.subscribe(header => {
        expect(header).toEqual({ Authorization: 'Bearer -accessToken-' });
      });
    });
  
    it('should assign the drawings observable.', () => {
      expect(subject.drawings$).toBeTruthy();
    });

    it('should assign the systemButtonDisabled observable.', () => {
      expect(subject.systemsButtonDisabled$).toBeTruthy();
    });
  });
  
  describe('onInit', () => {
    it('should request drawings to be loaded when initialised.', () => {
       // Need to setup the spy and then construct the component locally otherwise we would miss the call.
      const loadAllSpy = spyOn(drawingFacadeStub, 'loadAll').and.callThrough();
      
      const testfixture = TestBed.createComponent(DrawingComponent);
      subject = testfixture.componentInstance;
      testfixture.detectChanges();
      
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

    it('should disable the select systems buttons when there are no drawings', () => {
      //spyOnProperty(drawingFacadeStub, 'allDrawings$').and.returnValue(of([]));
      //const testfixture = TestBed.createComponent(DrawingComponent);
      const selectSystemsLink: HTMLElement = fixture.nativeElement.querySelector('a')
      fixture.detectChanges();
      
      console.log(selectSystemsLink.className);
      expect(selectSystemsLink.classList).toContain('disabled');

    });

    it('should enable the select systems buttons when there are drawings present', () => {

      spyOnProperty(drawingFacadeStub, 'allDrawings$').and.callFake(() => {
        console.log("fake prop called :");
        return of([]);
      }); 
      console.log("creating component locally");
      const testfixture = TestBed.createComponent(DrawingComponent);
      
      const selectSystemsLink: HTMLElement = testfixture.nativeElement.querySelector('a')
      
      fixture.detectChanges();

      console.log(selectSystemsLink.className);
      expect(selectSystemsLink.classList).not.toContain('disabled');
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
