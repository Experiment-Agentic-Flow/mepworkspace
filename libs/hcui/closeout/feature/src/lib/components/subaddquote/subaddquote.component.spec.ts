import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { SubContractorGroup, SubContractor, NewContractPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { SubaddquoteComponent } from './subaddquote.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

describe('SubaddquoteComponent', () => {
  let component: SubaddquoteComponent;
  let fixture: ComponentFixture<SubaddquoteComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any>{
    sub$: of(),
    updateSub() {},
    saveSub() {},
    updateQuote() {},
    updateQuoteUsingLineItemData() {},
    saveSubUsingLineItemData() {},
    updateSubPayloadState() {},
  };

  const dummyContractPayload: NewContractPayloadModel = {
    id: null,
    estimateId: null,
    groups: [],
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
        imports: [DevextremeTestDoublesModule, 
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
        ],
        declarations: [SubaddquoteComponent],
        providers: [
            { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(SubaddquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('contractPayLoadModelAsync.subscribe should set a value on contractPayloadModel', () => {
      // Arrange
      const expected = 'def456';
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: expected };

      // Act
      component.contractPayLoadModelAsync = of(dummyContractPayloadWithId);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.contractPayloadModel.id).toEqual(expected);
    });

    it('contractPayLoadModelAsync.subscribe should NOT set a new value on contractPayloadModel', () => {
      // Arrange
      const expected = 'ghi789';
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: expected };
      component.contractPayloadModel = dummyContractPayloadWithId;

      // Act
      component.contractPayLoadModelAsync = of(null);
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

        const fixture = TestBed.createComponent(SubaddquoteComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isV2Estimate).toEqual(testCase.expectedResponse);
      });
    });

    it('should set isV2Estimate to false if selectedEstimate is undefined', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimate$ = of(undefined);

      const fixture = TestBed.createComponent(SubaddquoteComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isV2Estimate).toEqual(false);
    });
  });

  it('should update/save using updateQuote from CloseoutFacade on addSubContractor call for v1 estimates', () => {
    class SubContractorGroupListMock implements SubContractorGroup {
      id: string;
      name: string;
      subtotal: number;
      tax: number;
      markup: number;
      overhead: number;
      calculated: boolean;
      subContractors: SubContractor[];
      total: number;
      deleted: boolean;
    }

    component.isV2Estimate = false;
    component.subContractorGroupModel = new SubContractorGroupListMock();
    component.subContractorGroupModel.subContractors = [];

    spyOn(closeoutFacadeStub, 'saveSub');
    component.addSubContractor();
    expect(closeoutFacadeStub.saveSub).toHaveBeenCalled();

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.addSubContractor();
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();

    expect(closeoutFacadeStub.saveSub).toHaveBeenCalledTimes(1); // on called one time
  });

  it('should update/save using updateQuoteUsingLineItemData from CloseoutFacade on addSubContractor call for v2 estimates', () => {
    class SubContractorGroupListMock implements SubContractorGroup {
      id: string;
      name: string;
      subtotal: number;
      tax: number;
      markup: number;
      overhead: number;
      calculated: boolean;
      subContractors: SubContractor[];
      total: number;
      deleted: boolean;
    }

    component.isV2Estimate = true;
    component.subContractorGroupModel = new SubContractorGroupListMock();
    component.subContractorGroupModel.subContractors = [];

    spyOn(closeoutFacadeStub, 'saveSubUsingLineItemData');
    component.addSubContractor();
    expect(closeoutFacadeStub.saveSubUsingLineItemData).toHaveBeenCalled();

    spyOn(closeoutFacadeStub, 'updateQuoteUsingLineItemData');
    component.addSubContractor();
    expect(closeoutFacadeStub.updateQuoteUsingLineItemData).toHaveBeenCalled();

    expect(closeoutFacadeStub.saveSubUsingLineItemData).toHaveBeenCalledTimes(1);
  });

  it('should translate Add Quote text when SubAddQuote component is created', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(SubaddquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
