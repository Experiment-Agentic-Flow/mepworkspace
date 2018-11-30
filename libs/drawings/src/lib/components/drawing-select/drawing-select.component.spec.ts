import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingSelectComponent } from './drawing-select.component';
import { Input, Component, Output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { of } from 'rxjs';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'dx-select-box',
  template: ''
})
class DxSelectBoxStubComponent {
  @Input() dataSource: any;
  @Input() displayExpr: any;
  @Input() valueExpr: any;
  @Input() value: any;
  onValueChanged: any;
}

describe('DrawingSelectComponent', () => {
  let component: DrawingSelectComponent;
  let drawingFacadeStub: DrawingsFacade;
  let fixture: ComponentFixture<DrawingSelectComponent>;

  beforeEach(async(() => {

    drawingFacadeStub = <any> {
      get allDrawings$() { return of(); },
      get selectedId$() { return of(); },
      loadAll() { },
      selectDrawing() {}
    };

    TestBed.configureTestingModule({
      declarations: [ DrawingSelectComponent, DxSelectBoxStubComponent ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub }
      ],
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
