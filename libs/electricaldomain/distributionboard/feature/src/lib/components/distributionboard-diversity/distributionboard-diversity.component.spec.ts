import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardDiversityComponent } from './distributionboard-diversity.component';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';

describe('DistributionboardDiversityComponent', () => {
  let component: DistributionboardDiversityComponent;
  let fixture: ComponentFixture<DistributionboardDiversityComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardDiversityComponent, StoreModule.forRoot({})],
      providers: [{ provide: DistributionBoardFacade, useFactory: () => dbFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardDiversityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
