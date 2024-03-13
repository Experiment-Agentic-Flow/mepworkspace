import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardLoadingMethodComponent } from './distributionboard-loadingmethod.component';
import { StoreModule } from '@ngrx/store';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { of } from 'rxjs';

describe('DistributionboardLoadingMethodComponent', () => {
  let component: DistributionBoardLoadingMethodComponent;
  let fixture: ComponentFixture<DistributionBoardLoadingMethodComponent>;

  beforeEach(async () => {
    const dbFacadeStub = <any>{
      get diversity$(){
        return of({
          diversityMode: DiversityMode.Manual
        });
      },
      get diversityOptions$(){
        return of({
          available: false,
          diversityMode:{
            available: false
          }
        });
      }
    };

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
