import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableEuroClassUi } from './cable-euro-class.ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Acidity, CableEuroClassification, CableEuroClassificationOptions, CableFacade, EuroClass, FlamingDroplets, SmokeProduction } from '@hcworkspace/electricaldomain/cable/data-access';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableEuroClassUi', () => {
  let component: CableEuroClassUi;
  let fixture: ComponentFixture<CableEuroClassUi>;
  let euroClass: CableEuroClassification = {
    euroClass: EuroClass.Undefined,
    smokeProduction: SmokeProduction.Undefined,
    acidity: Acidity.Undefined,
    flamingDroplets: FlamingDroplets.Undefined
  }
  let euroClassOpts: CableEuroClassificationOptions = {
    euroClass: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    smokeProduction: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    acidity: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    flamingDroplets: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    }
  }
  let cableFacade: Partial<CableFacade> = {
    cableEuroClass$: of(euroClass),
    fetchedEuroClassificationOptions$: of(euroClassOpts),
    inputEnabledSignal: signal(true),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableEuroClassUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
      providers: [{ provide: CableFacade, useValue: cableFacade },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableEuroClassUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
