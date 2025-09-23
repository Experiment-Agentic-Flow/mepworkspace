import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DistributionboardNoofwaysComponent } from './distributionboard-noofways.component';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

describe('DistributionboardNoofwaysComponent', () => {
  let component: DistributionboardNoofwaysComponent;
  let fixture: ComponentFixture<DistributionboardNoofwaysComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade, {
    updateDetailsValidationErrors: jest.fn(),
  });
  const pdFacadeStub = MockService(ProtectivedeviceFacade);
  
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
        {provide: ProtectivedeviceFacade, useFactory: () => pdFacadeStub},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardNoofwaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });  
  
  afterEach(() => {
    // restore the spy created with spyOn
    jest.restoreAllMocks();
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
    expect(component.isNoOfWaysValid(noOfWays, noOfWaysOptions)).toBe(true);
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
    expect(component.isNoOfWaysValid(noOfWays, noOfWaysOptions)).toBe(false);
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

    var spy = jest.spyOn(dbFacadeStub, 'updateNoOfWays');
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

    var spy = jest.spyOn(dbFacadeStub, 'updateNoOfWays');
    component.onNoOfWaysEditComplete(noOfWays, noOfWaysOptions);
    expect(spy).not.toHaveBeenCalled();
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
