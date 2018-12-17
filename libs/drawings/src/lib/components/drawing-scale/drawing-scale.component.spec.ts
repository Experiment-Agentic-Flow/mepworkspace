import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingScaleComponent } from './drawing-scale.component';
import { DxDropDownBoxModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { of } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';

describe('DrawingScaleComponent', () => {
  // let component: DrawingScaleComponent;
  // let fixture: ComponentFixture<DrawingScaleComponent>;

  let drawingFacadeStub: DrawingsFacade;

  drawingFacadeStub = <any> {
    loaded$: of([]),
    allDrawingScales$: of([]),
    selectedScale$: of({}),
    loadAllScales() {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrawingScaleComponent ],
      imports: [DxDropDownBoxModule, DxSelectBoxModule, DxTextBoxModule, FormsModule],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub},
        {provide: DrawingsConfig, useValue: {}}
      ]
    })
    .compileComponents();
  }));

//   beforeEach(() => {
//     fixture = TestBed.createComponent(DrawingScaleComponent);
//     component = fixture.componentInstance;
//     spyOn(component.scaleChangedEvent, 'emit');
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     expect(component).toBeTruthy();
//   });

  // it('should emit a set scale event if set scale by id is successful', ()=>{
  //   component.setScale();
  //   expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
  // })
});
