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
    loadAllScales() {}
  }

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

  it('should create', () => {
    const component = TestBed.createComponent(DrawingScaleComponent);
    expect(component).toBeTruthy();
  });
});
