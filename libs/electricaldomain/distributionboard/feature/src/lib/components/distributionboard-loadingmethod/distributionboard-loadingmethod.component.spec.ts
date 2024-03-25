import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardLoadingMethodComponent } from './distributionboard-loadingmethod.component';
import { StoreModule } from '@ngrx/store';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { MockService } from 'ng-mocks';

describe('DistributionboardLoadingMethodComponent', () => {
  let component: DistributionBoardLoadingMethodComponent;
  let fixture: ComponentFixture<DistributionBoardLoadingMethodComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardLoadingMethodComponent, StoreModule.forRoot({})],
      providers: [ { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub } ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardLoadingMethodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
