import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardCircuitlistComponent } from './distributionboard-circuitlist.component';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';

describe('DistributionboardCircuitlistComponent', () => {
  let component: DistributionboardCircuitlistComponent;
  let fixture: ComponentFixture<DistributionboardCircuitlistComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardCircuitlistComponent],
      providers: [
        {provide: DistributionBoardFacade, useFactory: () => dbFacadeStub},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardCircuitlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
