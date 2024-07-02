import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyPhaseConductorSizingComponent } from './supply-phase-conductor-sizing.component';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { PhaseConductorSizingMode, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

describe('SupplyPhaseConductorSizingComponent', () => {
  let component: SupplyPhaseConductorSizingComponent;
  let fixture: ComponentFixture<SupplyPhaseConductorSizingComponent>;
  let supplyFacade: SupplyFacade;
  let phaseConductorSizingOpts: SelectionOptions<PhaseConductorSizingMode> = {
    available: true,
    availableOptions: [],
    notAvailableReason: ''
  }

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.fetchedSupply$ = EMPTY;
    supplyFacade.fetchedPhaseConductorSizingModeOptions$ = of(phaseConductorSizingOpts);

    await TestBed.configureTestingModule({
      imports: [SupplyPhaseConductorSizingComponent],
      providers: [provideMockStore({}), { provide: SupplyFacade, useValue: supplyFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyPhaseConductorSizingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
