import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingSelectComponent } from './drawing-select.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Input, Component, Output, Directive } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MockComponent } from 'ng-mocks';
import { Store } from '@ngrx/store';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
 
@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}
describe('DrawingSelectComponent', () => {
  let component: DrawingSelectComponent;
  let drawingFacadeStub: DrawingsFacade;
  let fixture: ComponentFixture<DrawingSelectComponent>;

  const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };
  const store: Store<any> = <any>{
    select: () => { }
  };
  @Component({ selector: 'mep-ng-select', template: '' })
  class NgSelectTestDoubleComponent {
    @Input() items;
 
  }

  beforeEach(async(() => {

    drawingFacadeStub = <any> {
      get allDrawings$() { return of(); },
      get selectedId$() { return of(); },
      get drawings$() { return of(); },
      get selectedDrawing$() { return of(); },
      loadAll() { },
      selectDrawing() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule, FormsModule],
      declarations: [ DrawingSelectComponent,
        MockComponent(NgSelectComponent),NgSelectTestDoubleComponent,
        RouterLinkTestDoubleDirective],
        
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: Store, useFactory: () => store },
        { provide: Router, useFactory: () => router }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
