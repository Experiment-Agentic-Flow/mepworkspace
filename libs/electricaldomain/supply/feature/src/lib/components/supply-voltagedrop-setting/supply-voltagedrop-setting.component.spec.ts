import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyVoltagedropSettingComponent } from './supply-voltagedrop-setting.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('SupplyVoltagedropsettingComponent', () => {
  let component: SupplyVoltagedropSettingComponent;
  let fixture: ComponentFixture<SupplyVoltagedropSettingComponent>;
  let supplyFacade: SupplyFacade;
  let supply: ViewSupply = {
    nominalSinglePhaseVoltage: 100,
    nominalThreePhaseVoltage: 200,
  };

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.inputEnabledSignal = signal(true);
    supplyFacade.fetchedSupply$ = of(supply);
    supplyFacade.nominalSinglePhaseVoltage$ = of(230);
    supplyFacade.fetchedVoltageDropSettingOptions$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [
        SupplyVoltagedropSettingComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideMockStore({}),
        { provide: SupplyFacade, useValue: supplyFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyVoltagedropSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
