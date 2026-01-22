import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { FinalrentalequipmentComponent } from './finalrentalequipment.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';

describe('FinalrentalequipmentComponent', () => {
  let component: FinalrentalequipmentComponent;
  let fixture: ComponentFixture<FinalrentalequipmentComponent>;
  let closeoutFacade: CloseoutFacade;

  beforeEach(() => {
    closeoutFacade = MockService(CloseoutFacade);

    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [FinalrentalequipmentComponent],
      providers: [{ provide: CloseoutFacade, useValue: closeoutFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalrentalequipmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewRentalEquipment', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = jest.spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewRentalEquipment();
    expect(setSpy).toHaveBeenCalled();
  });

  it('should emit with onDataChange call', () => {
    jest.spyOn(component.rentalEquipmentChanged, 'emit');
    component.onDataChange({});
    expect(component.rentalEquipmentChanged.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {
    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });
});
