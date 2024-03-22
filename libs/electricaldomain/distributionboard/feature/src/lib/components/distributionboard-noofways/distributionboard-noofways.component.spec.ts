import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardNoofwaysComponent } from './distributionboard-noofways.component';
import { provideMockStore } from '@ngrx/store/testing';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { MockService } from 'ng-mocks';

describe('DistributionboardNoofwaysComponent', () => {
  let component: DistributionboardNoofwaysComponent;
  let fixture: ComponentFixture<DistributionboardNoofwaysComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardNoofwaysComponent],      
      providers: [
        {provide: DistributionBoardFacade, useFactory: () => dbFacadeStub},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardNoofwaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
