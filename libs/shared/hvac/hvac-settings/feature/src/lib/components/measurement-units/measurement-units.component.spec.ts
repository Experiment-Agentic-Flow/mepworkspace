import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { MeasurementUnitsComponent } from './measurement-units.component';

describe('MeasurementUnitsComponent', () => {
  let component: MeasurementUnitsComponent;
  let fixture: ComponentFixture<MeasurementUnitsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, MeasurementUnitsComponent
      ]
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
