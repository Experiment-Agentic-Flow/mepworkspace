import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { provideZoneChangeDetection } from '@angular/core';
import { ContractPayloadModel, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { SubaddgroupComponent } from './subaddgroup.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { NEVER, of } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HeaderButtonsComponent } from '../header-buttons/header-buttons.component';

describe('SubaddgroupComponent', () => {
  let component: SubaddgroupComponent;
  let fixture: ComponentFixture<SubaddgroupComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let estimatesApi: EstimatesApi;

  const dummyContractPayload: ContractPayloadModel = {
    id: null,
    estimateId: null,
    groups: [],
  };

  const dummySubContractorGroupSingle: SubContractorGroup = {
    id: null,
    name: '',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 0,
    calculated: false,
    subContractors: null,
    total: 0,
    deleted: false,
  };

  const expectedContractPayload: ContractPayloadModel = {
    id: null,
    estimateId: '123',
    groups: [dummySubContractorGroupSingle],
  };

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.savingSub$ = of(false);
    closeoutFacadeStub.sub$ = NEVER;
    spyOnAllFunctions(closeoutFacadeStub);

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = NEVER;

    TestBed.configureTestingModule({
      declarations: [SubaddgroupComponent],
      imports: [
        HeaderButtonsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DevextremeTestDoublesModule,
      ],
      providers: [
        SubaddgroupComponent,
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SubaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have costAllocationFilter set to Subcontractor', () => {
    expect(component.costAllocationFilter).toEqual({ filterByCostCategory: 'Subcontractor' });
  });

  describe('ngOnInit()', () => {
    it('contractPayLoadModel$.subscribe should set a value on contractPayloadModel', () => {
      // Arrange
      const expected = 'def456';
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: expected };

      // Act
      component.contractPayLoadModel$ = of(dummyContractPayloadWithId);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.contractPayloadModel.id).toEqual(expected);
    });

    it('contractPayLoadModel$.subscribe should NOT set a new value on contractPayloadModel', () => {
      // Arrange
      const expected = 'ghi789';
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: expected };
      component.contractPayloadModel = dummyContractPayloadWithId;

      // Act
      component.contractPayLoadModel$ = of(null);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.contractPayloadModel.id).toEqual(expected);
    });

    [
      { estimateVersion: 1, expectedResponse: false },
      { estimateVersion: 2, expectedResponse: true },
    ].forEach((testCase) => {
      it('estimatesFacade.selectedEstimate$ should set isV2Estimate to correct value', () => {
        const testEstimate = {
          version: testCase.estimateVersion,
        } as Estimate;
        estimatesApi.selectedEstimate$ = of(testEstimate);

        const fixture = TestBed.createComponent(SubaddgroupComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isV2Estimate).toEqual(testCase.expectedResponse);
      });

      it('should set isV2Estimate to false if selectedEstimate is undefined', () => {
        estimatesApi.selectedEstimate$ = of(undefined);

        const fixture = TestBed.createComponent(SubaddgroupComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isV2Estimate).toEqual(false);
      });
    });
  });

  describe('addSubContractorGroupClick()', () => {
    it('should save', () => {
      // Arrange
      component.contractPayloadModel = dummyContractPayload;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      component.estimateId = '123';
      component.isV2Estimate = false;

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(closeoutFacadeStub.saveSub).toHaveBeenCalledWith(expectedContractPayload);
    });

    it('should call saveSubUsingLineItemData for isV2Estimate=true ', () => {
      // Arrange
      component.contractPayloadModel = dummyContractPayload;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      component.estimateId = '123';
      component.isV2Estimate = true;

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(closeoutFacadeStub.saveSubUsingLineItemData).toHaveBeenCalledWith(expectedContractPayload);
    });

    it('should NOT save if currently in the process of creating the contract model', () => {
      // Arrange
      closeoutFacadeStub.savingSub$ = of(true);
      fixture = TestBed.createComponent(SubaddgroupComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.contractPayloadModel = dummyContractPayload;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      component.isV2Estimate = false;

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(closeoutFacadeStub.saveSub).not.toHaveBeenCalled();
    });

    it('should NOT save if the contract model Id is set', () => {
      // Arrange
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(closeoutFacadeStub.saveSub).not.toHaveBeenCalled();
    });

    it('should call updateSub from CloseoutFacade for v1 estimates', () => {
      // Arrange
      component.isV2Estimate = false;
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(closeoutFacadeStub.updateSub).toHaveBeenCalledWith(dummySubContractorGroupSingle);
    });

    it('should call updateSubUsingLineItemData from CloseoutFacade for v2 estimates', () => {
      // Arrange
      component.isV2Estimate = true;
      component.estimateId = '123';
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(closeoutFacadeStub.updateSubUsingLineItemData).toHaveBeenCalledWith(dummySubContractorGroupSingle, '123');
    });

    it('should NOT update if the contract payload model has no Id', () => {
      // Arrange
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: '' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      component.isV2Estimate = false;

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(closeoutFacadeStub.updateSub).not.toHaveBeenCalled();
    });
  });

  it('should translate Add Group title when SubAddGroup component is created', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const spy = jest.spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(SubaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('closeout.subcontractorsTab.addGroup');
  });
});
