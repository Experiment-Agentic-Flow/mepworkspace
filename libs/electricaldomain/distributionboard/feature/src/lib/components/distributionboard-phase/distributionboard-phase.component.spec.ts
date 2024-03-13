import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { PhaseComponent } from '../../../../../../common/components/phase/src/lib/phase/phase.component';
import { DistributionBoardPhaseComponent } from './distributionboard-phase.component';
import { of } from 'rxjs';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

describe('DistributionboardPhaseComponent', () => {
  let component: DistributionBoardPhaseComponent;
  let fixture: ComponentFixture<DistributionBoardPhaseComponent>;

  beforeEach(async () => {
    const dbFacadeStub = <any>{
      get phase$(){return of(Phase.Three);},
      get phaseOptions$(){return of({});},
    };

    await TestBed.configureTestingModule({
      imports: [DistributionBoardPhaseComponent],
      providers: [
        {provide: DistributionBoardFacade, useFactory: () => dbFacadeStub},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardPhaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
