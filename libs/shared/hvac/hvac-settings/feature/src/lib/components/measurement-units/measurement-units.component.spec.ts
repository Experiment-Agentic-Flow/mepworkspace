import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { TranslocoService } from "@ngneat/transloco";
import { of } from "rxjs";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { MeasurementUnitsComponent } from './measurement-units.component';
import { MockService } from "ng-mocks";

describe('MeasurementUnitsComponent', () => {
  let component: MeasurementUnitsComponent;
  let fixture: ComponentFixture<MeasurementUnitsComponent>;

  const translocoServiceStub = MockService(TranslocoService, <any>{
    selectTranslate(key) {
      return of(key);
    },
    translate(key) {
      return key;
    },
    config: {
      availableLangs: ['en-en'],
      defaultLang: 'en-en',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  });

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
      ],
      imports: [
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
      jest.spyOn(component.selectionChangedEvent, 'emit');
      component.onSelectionChanged(mockEvent);
      expect(component.selectionChangedEvent.emit).toHaveBeenCalledWith(mockEvent);
    });
  });

});
