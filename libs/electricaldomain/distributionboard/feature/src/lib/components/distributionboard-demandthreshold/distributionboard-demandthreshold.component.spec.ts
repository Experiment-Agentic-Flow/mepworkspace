import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { DistributionboardDemandthresholdComponent } from './distributionboard-demandthreshold.component';

describe('DistributionboardDemandthresholdComponent', () => {
  let component: DistributionboardDemandthresholdComponent;
  let fixture: ComponentFixture<DistributionboardDemandthresholdComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  let numberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 1,
    maxValue: 1000,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    additionalInfo: ''
  }
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardDemandthresholdComponent,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [{ provide: DistributionBoardFacade, useFactory: () => dbFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardDemandthresholdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should local demand threshold be true', () => {
    let localDemandThreshold = 100;
    expect(component.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions)).toBeTrue();
  });

  it('should local demand threshold be false', () => {
    let localDemandThreshold = 10001;
    expect(component.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions)).toBeFalse();
  });

  it('should defined load diversity be true', () => {
    let diversity = {diversityMode: DiversityMode.DefineLoad};
    expect(component.isDefinedLoadDiversity(diversity)).toBeTrue();
  });

  it('should defined load diversity be false', () => {
    let diversity = {diversityMode: DiversityMode.Manual};
    expect(component.isDefinedLoadDiversity(diversity!)).toBeFalse();
  });
 
  it('should update local demand threshold be called', () => {
    const localDemandThreshold = 100;

    const spy = spyOn(dbFacadeStub, 'updateLocalDemandThreshold');

    component.onLocalDemandThresholdEditComplete(localDemandThreshold, numberOptions);

    expect(spy).toHaveBeenCalled();
  });

  it('should update local demand threshold not be called', () => {
    let localDemandThreshold = 1001; 
    var spy = spyOn(dbFacadeStub, 'updateLocalDemandThreshold');
    component.onLocalDemandThresholdEditComplete(localDemandThreshold, numberOptions);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should update local demand threshold not be called', () => {
    var errorMessage = component.getLocalDemandThresholdError('Local Demand Threshold', numberOptions);
    expect(errorMessage).toBe("1 ≤ Local Demand Threshold ≤ 1000");
  });
});
