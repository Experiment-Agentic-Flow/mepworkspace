import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardDiversityComponent } from './distributionboard-diversity.component';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';

describe('DistributionboardDiversityComponent', () => {
  let component: DistributionboardDiversityComponent;
  let fixture: ComponentFixture<DistributionboardDiversityComponent>;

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
      imports: [DistributionboardDiversityComponent, StoreModule.forRoot({})],
      providers: [ { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub} ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardDiversityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
