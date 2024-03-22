import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { DistributionBoardPhaseComponent } from './distributionboard-phase.component';
import { MockService } from 'ng-mocks';

describe('DistributionboardPhaseComponent', () => {
  let component: DistributionBoardPhaseComponent;
  let fixture: ComponentFixture<DistributionBoardPhaseComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  
  beforeEach(async () => {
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
