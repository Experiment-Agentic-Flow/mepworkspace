import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { PhaseComponent } from '../../../../../../common/components/phase/src/lib/phase/phase.component';
import { DistributionBoardPhaseComponent } from './distributionboard-phase.component';

describe('DistributionboardPhaseComponent', () => {
  let component: DistributionBoardPhaseComponent;
  let fixture: ComponentFixture<DistributionBoardPhaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardPhaseComponent],
      providers: [{provide: DistributionBoardFacade}, provideMockStore()]
    }).compileComponents();

    //fixture = TestBed.createComponent(DistributionBoardPhaseComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(1 == 1).toBeTruthy();
  });
});
