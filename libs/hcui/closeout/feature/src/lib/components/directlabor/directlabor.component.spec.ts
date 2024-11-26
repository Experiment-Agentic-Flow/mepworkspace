import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectlaborComponent } from './directlabor.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { LaborPayloadModel, LaborCrewItemModel, LaborBlendedModel } from '@hcworkspace/hcui/closeout/data-access';
import { of, Observable } from 'rxjs';
import { Component, Input } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { MockService } from 'ng-mocks';

describe('DirectlaborComponent', () => {
  let component: DirectlaborComponent;
  let fixture: ComponentFixture<DirectlaborComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let mockAptrinsic: AptrinsicService;

  const dummyPayload: LaborPayloadModel = {
    id: 'a',
    estimateId: '',
    rateType: 0,
    crewItemList: [{ id: '', description: '', quantity: 1, cost: 1, burden: 1, fringe: 1, total: 1, delete: false }],
    indirectLaborCrewItemList: [],
    blended: { cost: 0, fringe: 0, burden: 0, total: 0 },
    crewCostPerHour: 0,
    directLaborTotalHours: 0,
    directLaborCostTotal: 0,
    indirectLaborCostTotal: 0,
    indirectLaborHoursTotal: 0,

    totalHours: 0,
    laborCostTotal: 0,
    directStarted: false,
    indirectStarted: false,
    breakdownStarted: false,
  };

  @Component({ template: '', selector: 'mep-blendedrate' })
  class BlendedRateMockComponent {
    @Input() currencySymbol$;
    @Input() getValidValue: (newValue: any) => number;
    @Input() currency$: Observable<string>;
  }

  @Component({ template: '', selector: 'mep-crewrate' })
  class CrewRateMockComponent {
    @Input() currencySymbol$;
    @Input() getValidValue: (newValue: any) => number;
  }
  beforeEach(waitForAsync(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.labor$ = of(dummyPayload);

    mockAptrinsic = MockService(AptrinsicService);
    mockAptrinsic.aptrinsicTrack = jest.fn();

    TestBed.configureTestingModule({
      imports: [
        CommonModule,
        FormsModule,
        NgSelectModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [DirectlaborComponent, BlendedRateMockComponent, CrewRateMockComponent],

      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: AptrinsicService, useValue: mockAptrinsic },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectlaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit with switchLaborRate', () => {
    jest.spyOn(mockAptrinsic, 'aptrinsicTrack').mockImplementation(() => {});
    component.laborModel = dummyPayload;
    jest.spyOn(component.saveLabor, 'emit');

    component.switchLaborRate({ value: 1 });
    expect(component.saveLabor.emit).toHaveBeenCalled();
  });

  it('should still emit with switchLaborRate if value is not 1', () => {
    jest.spyOn(mockAptrinsic, 'aptrinsicTrack').mockImplementation(() => {});
    component.laborModel = dummyPayload;
    jest.spyOn(component.saveLabor, 'emit');

    component.switchLaborRate({ value: -1 });
    expect(component.saveLabor.emit).toHaveBeenCalled();
  });

  it('should emit with onSaveLabor', () => {
    jest.spyOn(component.saveLabor, 'emit');

    component.onSaveLabor(dummyPayload);
    expect(component.saveLabor.emit).toHaveBeenCalled();
  });

  it('should show blended filled in as false', () => {
    const foo: LaborBlendedModel = {
      cost: 0,
      burden: 0,
      fringe: 0,
      total: 0,
    };

    component.laborModel = <any>{ blended: foo };
    const result = component.isBlendedFilledIn();
    expect(result).toBe(false);
  });

  it('should show calculated filled in as false', () => {
    const foo: LaborCrewItemModel = {
      id: '',
      description: '',
      quantity: 0,
      cost: 0,
      burden: 0,
      fringe: 0,
      total: 0,
      delete: false,
    };
    component.laborModel = <any>{ crewItemList: [foo] };
    const result = component.isCalculatedFilledIn();
    expect(result).toBe(false);
  });

  it('should show blended filled as true', () => {
    component.laborModel = dummyPayload;
    component.laborModel.blended.cost = 10;
    const result = component.isBlendedFilledIn();
    expect(result).toBe(true);
  });

  it('should show calculated filled as true', () => {
    component.laborModel = dummyPayload;
    component.laborModel.crewItemList[0] = {
      id: '',
      description: '',
      quantity: 1,
      cost: 1,
      burden: 1,
      fringe: 1,
      total: 1,
      delete: false,
    };
    const result = component.isCalculatedFilledIn();
    expect(result).toBe(true);
  });

  it('should translate the type options', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = jest.spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(DirectlaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(translationSpy).toHaveBeenCalledWith('closeout.laborTab.averageCrewRate');
    expect(translationSpy).toHaveBeenCalledWith('closeout.laborTab.calculatedCrewRate');
  });

  describe('onGetValidValue()', () => {
    it('should return 0 if input is null', () => {
      const mockInputValue = null;
      const result = component.onGetValidValue(mockInputValue);
      fixture.detectChanges();
      expect(result).toEqual(0);
    });

    it('should return 0 if input is non-numeric', () => {
      const mockInputValue = 'string';
      const result = component.onGetValidValue(mockInputValue);
      fixture.detectChanges();
      expect(result).toEqual(0);
    });

    it('should return 0 if input is negative', () => {
      const mockInputValue = -42;
      const result = component.onGetValidValue(mockInputValue);
      fixture.detectChanges();
      expect(result).toEqual(0);
    });

    it('should return valid value if input is valid', () => {
      const mockInputValue = 12;
      const result = component.onGetValidValue(mockInputValue);
      fixture.detectChanges();
      expect(result).toEqual(12);
    });
  });
});
