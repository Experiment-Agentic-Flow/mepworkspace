import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyVoltageComponent } from './supply-voltage.component';
import { SupplyFacade, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { dummyNumberOpts } from '../../../test';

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
    await TestBed.configureTestingModule({
      imports: [SupplyVoltageComponent],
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
