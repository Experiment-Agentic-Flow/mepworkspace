import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CablePhaseUi } from './cable-phase.ui';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { SelectionOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

describe('CablePhaseUi', () => {
  let component: CablePhaseUi;
  let fixture: ComponentFixture<CablePhaseUi>;
  let phaseOpts : SelectionOptions<Phase> = {
    availableOptions: [],
    available: true,
    notAvailableReason: ''
  }
  let cableFacade: Partial<CableFacade> = {
    phase$ : of(Phase.Three),
    fetchedPhaseOptions$: of(phaseOpts)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CablePhaseUi],
      providers: [{provide: CableFacade, useValue: cableFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(CablePhaseUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
