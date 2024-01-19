import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { ContractPayloadModel, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { SubaddgroupComponent } from './subaddgroup.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

describe('SubaddgroupComponent', () => {
  let component: SubaddgroupComponent;
  let fixture: ComponentFixture<SubaddgroupComponent>;
  const closeoutFacadeStub = <any>{
    sub$: of(),
    savingSub$: of(false),
    updateSub() {},
    updateSubUsingLineItemData() {},
    saveSub() {},
    saveSubUsingLineItemData() {},
  };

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

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const dummyEstimate = <any>{
    version: 1,
  };

  let estimateFacadeStub: HcuiEstimatesFacade;
  estimateFacadeStub = <any>{
    selectedEstimate$: of(dummyEstimate),
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [SubaddgroupComponent],
        imports: [DevextremeTestDoublesModule, 
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
        ],
        providers: [
          SubaddgroupComponent,
            { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    closeoutFacadeStub.savingSub$ = of(false);

    fixture = TestBed.createComponent(SubaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
        const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
        const testEstimate = <any>{
          version: testCase.estimateVersion,
        };
        estimateFacade.selectedEstimate$ = of(testEstimate);

        const fixture = TestBed.createComponent(SubaddgroupComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isV2Estimate).toEqual(testCase.expectedResponse);
      });

      it('should set isV2Estimate to false if selectedEstimate is undefined', () => {
        const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
        estimateFacade.selectedEstimate$ = of(undefined);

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
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const saveSpy = spyOn(closeoutFacadeStub, 'saveSub');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(saveSpy).toHaveBeenCalledWith(expectedContractPayload);
    });

    it('should call saveSubUsingLineItemData for isV2Estimate=true ', () => {
      // Arrange
      component.contractPayloadModel = dummyContractPayload;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      component.estimateId = '123';
      component.isV2Estimate = true;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const saveSpy = spyOn(closeoutFacadeStub, 'saveSubUsingLineItemData');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(saveSpy).toHaveBeenCalledWith(expectedContractPayload);
    });

    it('should NOT save if currently in the process of creating the contract model', () => {
      // Arrange
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      closeoutFacadeStub.savingSub$ = of(true);
      const saveSpy = spyOn(closeoutFacadeStub, 'saveSub');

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
      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('should NOT save if the contract model Id is set', () => {
      // Arrange
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const saveSpy = spyOn(closeoutFacadeStub, 'saveSub');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('should call updateSub from CloseoutFacade for v1 estimates', () => {
      // Arrange
      component.isV2Estimate = false;
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const updateSpy = spyOn(closeoutFacadeStub, 'updateSub');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(updateSpy).toHaveBeenCalledWith(dummySubContractorGroupSingle);
    });

    it('should call updateSubUsingLineItemData from CloseoutFacade for v2 estimates', () => {
      // Arrange
      component.isV2Estimate = true;
      component.estimateId = '123';
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const updateSpy = spyOn(closeoutFacadeStub, 'updateSubUsingLineItemData');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(updateSpy).toHaveBeenCalledWith(dummySubContractorGroupSingle, '123');
    });

    it('should NOT update if the contract payload model has no Id', () => {
      // Arrange
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: '' };
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      component.isV2Estimate = false;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const updateSpy = spyOn(closeoutFacadeStub, 'updateSub');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  it('should translate Add Group title when SubAddGroup component is created', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(SubaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
