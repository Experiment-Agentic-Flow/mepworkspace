import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardDetailsComponent } from './distributionboard-details.component';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';

describe('DistributionboardDetailsComponent', () => {
  let component: DistributionBoardDetailsComponent;
  let fixture: ComponentFixture<DistributionBoardDetailsComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardDetailsComponent],
      providers: [
        {provide: DistributionBoardFacade, useFactory: () => dbFacadeStub},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
