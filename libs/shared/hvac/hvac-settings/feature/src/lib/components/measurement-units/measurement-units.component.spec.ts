import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { MeasurementUnitsComponent } from './measurement-units.component';

describe('MeasurementUnitsComponent', () => {
  let component: MeasurementUnitsComponent;
  let fixture: ComponentFixture<MeasurementUnitsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, ],
      declarations: [MeasurementUnitsComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MeasurementUnitsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onSelectionChanged', () => {
    it('should emit the selection changed event', () => {
      const mockEvent = { target: { value: 'test' } };
      spyOn(component.selectionChangedEvent, 'emit');
      component.onSelectionChanged(mockEvent);
      expect(component.selectionChangedEvent.emit).toHaveBeenCalledWith(mockEvent);
    });
  });

});
