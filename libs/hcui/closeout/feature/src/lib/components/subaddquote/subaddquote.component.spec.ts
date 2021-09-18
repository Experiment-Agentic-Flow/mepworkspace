import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubaddquoteComponent } from './subaddquote.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { SubContractorGroup, SubContractor, NewContractPayloadModel } from '@hcworkspace/hcui/closeout/data-access'
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SubaddquoteComponent', () => {
  let component: SubaddquoteComponent;
  let fixture: ComponentFixture<SubaddquoteComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {},
    saveSub() {},
    updateQuote() {}
  };

  const dummyContractPayload: NewContractPayloadModel = {
    id: null,
    estimateId: null,
    groups: []
  }

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
      declarations: [ SubaddquoteComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubaddquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', ()=>{
    it('contractPayLoadModelAsync.subscribe should set a value on contractPayloadModel', ()=>{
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

    it('contractPayLoadModelAsync.subscribe should NOT set a new value on contractPayloadModel', ()=>{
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

  })

  it('should update/save on addSubContractor call', () => {
    class SubContractorGroupListMock implements SubContractorGroup{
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

  it('should translate Add Quote text when SubAddQuote component is created', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(SubaddquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
