import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyPhaseUi } from './supply-phase.ui';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { PhaseComponent } from '@hcworkspace/electricaldomain/common/components/phase';
import { Observable, of } from 'rxjs';
import { Phase, SelectionOption, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

export class MockFacade{
  constructor() {
    this.phase$ = new Observable<Phase>();
    let selOpts : SelectionOptions<Phase> = { available: true, availableOptions: [] as Array<SelectionOption<Phase>>, notAvailableReason: ""};
    this.fetchedPhaseOptions$ = of(selOpts);
  }
  phase$: Observable<Phase | undefined>;
  fetchedPhaseOptions$: Observable<SelectionOptions<Phase> | undefined>;
}


describe('SupplyPhaseUi', () => {
  let component: SupplyPhaseUi;
  let fixture: ComponentFixture<SupplyPhaseUi>;
  let facade: Partial<SupplyFacade> = new MockFacade();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplyPhaseUi],
      providers: [{provide: SupplyFacade, useValue: facade}, provideMockStore({})]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyPhaseUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
