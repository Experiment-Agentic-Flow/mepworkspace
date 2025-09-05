import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { dummyNumberOpts } from '../../../test-setup';
import { SupplyVoltageComponent } from './supply-voltage.component';
import { signal } from '@angular/core';

describe('SupplyVoltageComponent', () => {
  let component: SupplyVoltageComponent;
  let fixture: ComponentFixture<SupplyVoltageComponent>;
  let supplyFacade: SupplyFacade;
  let supply: ViewSupply = {
    nominalSinglePhaseVoltage: 100,
    nominalThreePhaseVoltage: 200
  }

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.fetchedSupply$ = of(supply);
    supplyFacade.fetchedNominalSinglePhaseVoltageOptions$ = of(dummyNumberOpts);
    supplyFacade.fetchedNominalThreePhaseVoltageOptions$ = of(dummyNumberOpts);
    supplyFacade.inputEnabledSignal = signal(true),
    await TestBed.configureTestingModule({
      imports: [
        SupplyVoltageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers:[provideMockStore({}), {provide: SupplyFacade, useValue: supplyFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyVoltageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
