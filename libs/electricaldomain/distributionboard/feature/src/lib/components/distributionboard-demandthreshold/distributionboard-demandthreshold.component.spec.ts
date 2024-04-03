import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardDemandthresholdComponent } from './distributionboard-demandthreshold.component';
import { MockService } from 'ng-mocks';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { StoreModule } from '@ngrx/store';

describe('DistributionboardDemandthresholdComponent', () => {
  let component: DistributionboardDemandthresholdComponent;
  let fixture: ComponentFixture<DistributionboardDemandthresholdComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardDemandthresholdComponent, StoreModule.forRoot({})],
      providers: [{ provide: DistributionBoardFacade, useFactory: () => dbFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardDemandthresholdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
