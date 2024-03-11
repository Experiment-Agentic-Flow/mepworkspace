import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardDetailsComponent } from './distributionboard-details.component';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

describe('DistributionboardDetailsComponent', () => {
  let component: DistributionBoardDetailsComponent;
  let fixture: ComponentFixture<DistributionBoardDetailsComponent>;

  beforeEach(async () => {
    const dbFacadeStub = <any>{
      get phase$(){return of(Phase.Three);},
      get phaseOptions$(){return of({});},
      get noOfWays$(){return of(1);},
      get noOfWaysOptions$(){return of({});}
    };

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
