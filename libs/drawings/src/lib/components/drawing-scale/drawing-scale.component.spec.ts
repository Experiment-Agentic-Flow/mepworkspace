import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingScaleComponent } from './drawing-scale.component';
import { DxDropDownBoxModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { of } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';

describe('DrawingScaleComponent', () => {
  let component: DrawingScaleComponent;
  let fixture: ComponentFixture<DrawingScaleComponent>;

  let drawingFacadeStub: DrawingsFacade;

  drawingFacadeStub = <any> {
    loaded$: of([]),
    allDrawingScales$: of([]),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    loadAllScales() {}
  }

  const activeDrawing = {
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          src: '../../assets/testDrawings/Topkapi_Palace_plan.svg',
          scale: {
            id: 'scale1',
            name: '1 = 10 feet',
            screenLength: 1.0,
            scaleType: 'Engineering',
            screenUoM: {
              id: '5786b056abcf3357ba547080',
              name: 'Inches',
              abbreviation: 'In',
              isMetric: false
            },
            drawingLength: 10.0,
            drawingUoM: {
              id: '57868145abcf3357ba547073',
              name: 'Feet',
              abbreviation: 'ft',
              isMetric: false
            },
            order: 200
          }
        };


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrawingScaleComponent ],
      imports: [DxDropDownBoxModule, DxSelectBoxModule, DxTextBoxModule, FormsModule],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub},
        { provide: DrawingsConfig, useValue: {}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingScaleComponent);
    component = fixture.componentInstance;
    component.activeDrawing = activeDrawing;
    spyOn(component.scaleChangedEvent, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a set scale event if set scale by id is successful', ()=>{
    component.setScale();
    expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
  })

  it('should set UoM when onUomChanged is called', ()=>{
    component.onUomChanged({ selectedItem: { name: 'NEWUOM'}});
    expect(component.knownLength.uom.name).toBe('NEWUOM');
  })

});
