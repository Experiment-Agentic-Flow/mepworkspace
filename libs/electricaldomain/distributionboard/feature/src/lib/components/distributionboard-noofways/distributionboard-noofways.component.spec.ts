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
      additionalInfo: null
    };
    expect(component.checkIfNoOfWaysValid(noOfWays, noOfWaysOptions)).toBeTrue();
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
      additionalInfo: null
    };
    expect(component.checkIfNoOfWaysValid(noOfWays, noOfWaysOptions)).toBeFalse();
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
      additionalInfo: null
    };

    var spy = spyOn(dbFacadeStub, 'updateNoOfWays');
    component.onUpdateNoOfWays(noOfWays, noOfWaysOptions);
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
      additionalInfo: null
    };

    var spy = spyOn(dbFacadeStub, 'updateNoOfWays');
    component.onUpdateNoOfWays(noOfWays, noOfWaysOptions);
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
      additionalInfo: null
    };

    var spy = spyOn(dbFacadeStub, 'updateApplyEnable');
    component.checkApplyBtnStatus(noOfWays, noOfWaysOptions);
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
      additionalInfo: null
    };
    expect(component.getNoOfWaysError('Number Of Ways', noOfWaysOptions)).toBeDefined();
  });
});
