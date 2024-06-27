import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplySpecificPhaseComponent } from './supply-specific-phase.component';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { SelectionOptions, SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of } from 'rxjs';


describe('SupplySpecificPhaseComponent', () => {
  let component: SupplySpecificPhaseComponent;
  let fixture: ComponentFixture<SupplySpecificPhaseComponent>;
  let specificPhaseOpts: SelectionOptions<SpecificPhase> = {
    available: true,
    availableOptions: [],
    notAvailableReason: '',
  }
  let supplyFacade: Partial<SupplyFacade> = {
    specificPhase$: of(SpecificPhase.SingleA),
    specificPhaseOptions$: of(specificPhaseOpts),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplySpecificPhaseComponent],
      providers: [{ provide: SupplyFacade, useValue: supplyFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplySpecificPhaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
