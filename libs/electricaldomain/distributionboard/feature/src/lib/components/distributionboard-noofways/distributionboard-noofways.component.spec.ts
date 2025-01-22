import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DistributionboardNoofwaysComponent } from './distributionboard-noofways.component';

describe('DistributionboardNoofwaysComponent', () => {
  let component: DistributionboardNoofwaysComponent;
  let fixture: ComponentFixture<DistributionboardNoofwaysComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardNoofwaysComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],      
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

  it('should no of ways be valid', ()=>{
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 1,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 1,
      additionalInfo: ""
    };
    expect(component.isNoOfWaysValid(noOfWays, noOfWaysOptions)).toBeTrue();
  });

  it('should no of ways be invalid', ()=>{
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 8,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 8,
      additionalInfo: ""
    };
    expect(component.isNoOfWaysValid(noOfWays, noOfWaysOptions)).toBeFalse();
  });

  it('should update no of ways be called', ()=>{
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 4,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 4,
      additionalInfo: ""
    };

    var spy = spyOn(dbFacadeStub, 'updateNoOfWays');
    component.onNoOfWaysEditComplete(noOfWays, noOfWaysOptions);
    expect(spy).toHaveBeenCalled();
  });

  it('should update no of ways not be called', ()=>{
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 8,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 8,
      additionalInfo: ""
    };

    var spy = spyOn(dbFacadeStub, 'updateNoOfWays');
    component.onNoOfWaysEditComplete(noOfWays, noOfWaysOptions);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should apply button status be called', ()=>{
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 8,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 8,
      additionalInfo: ""
    };

    var spy = spyOn(dbFacadeStub, 'updateApplyEnable');
    component.onNoOfWaysEditComplete(noOfWays, noOfWaysOptions);
    expect(spy).toHaveBeenCalled();
  });

  it('should return no of ways error message', ()=>{
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 8,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 8,
      additionalInfo: ""
    };
    expect(component.getNoOfWaysError('Number Of Ways', noOfWaysOptions)).toBeDefined();
  });
});
