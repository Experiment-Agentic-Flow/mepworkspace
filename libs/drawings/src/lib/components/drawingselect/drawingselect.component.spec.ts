import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { DrawingselectComponent } from './drawingselect.component';
import { FileUploadComponent, DrawingListComponent, DrawingsFacade, DrawingsConfig } from '@hcworkspace/drawings';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Input, Directive } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router } from '@angular/router';
import { AuthState, ClearToken } from '@hcworkspace/persist';
import { NgSelectComponent } from '@ng-select/ng-select';

import { of, empty } from 'rxjs';
import { Store } from '@ngrx/store';
@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}

describe('DrawingselectComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let component: DrawingselectComponent;
  let fixture: ComponentFixture<DrawingselectComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  let drawingsConfigStub: DrawingsConfig;
  let drawingFacadeStub: DrawingsFacade;
  beforeEach(() => {
    
    storeStub = <any> {
      select(selector: any) { return empty(); }, 
      dispatch(action: any) { } 
    }

    drawingsConfigStub = <any>{ getSelectedEstimateId() {  } };
  });

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {} };
    drawingFacadeStub = <any> {
      loadAll() { },
      loadAllScales() { },
      get drawings$() { return; },
      get loadDrawingsBusy$() { return; },
      get scalesLoaded$() { return; },
      get loaded$() { return of(true); },
      get allDrawings$() { return of();},
      get convertingDrawings$() { return of();},
      get selectedDrawing$() { return of(); },
      convertDrawing() {},
      editDrawingName() {}
    };
    
    const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };
     
    const activatedRoute: ActivatedRoute = <any>{};
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DevextremeTestDoublesModule,FormsModule
      ],
      declarations: [ DrawingselectComponent, 
        MockComponent(FileUploadComponent),
        MockComponent(DrawingListComponent), BusyStubDirective,
        MockComponent(NgSelectComponent),
        RouterLinkTestDoubleDirective],
        providers: [
          { provide: ActivatedRoute, useFactory: () => activatedRoute },
          { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
          { provide: Router, useFactory: () => router },
          { provide: Store, useFactory: () => storeStub },
          { provide: DrawingsConfig, useValue: {} }
        ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingselectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
