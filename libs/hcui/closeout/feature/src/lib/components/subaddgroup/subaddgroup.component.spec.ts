import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { ContractPayloadModel, SubContractorGroup, SubContractor } from '@hcworkspace/hcui/closeout/data-access'
import { SubaddgroupComponent } from './subaddgroup.component'
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SubaddgroupComponent', () => {
  let component: SubaddgroupComponent;
  let fixture: ComponentFixture<SubaddgroupComponent>;
  const closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {},
    saveSub() {}
  };

  const dummyContractPayload: ContractPayloadModel = {
    id: null,
    estimateId: null,
    groups: []
  }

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
    deleted: false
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

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubaddgroupComponent ],
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
      providers: [ SubaddgroupComponent,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubaddgroupComponent);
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

  describe('addSubContractorGroupClick()', ()=>{
    it('should save', ()=>{
      // Arrange
      component.contractPayloadModel = dummyContractPayload;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const saveSpy = spyOn(closeoutFacadeStub, 'saveSub');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(saveSpy).toHaveBeenCalledWith(dummyContractPayload);
    });

    it('should update', ()=>{
      // Arrange
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' }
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

  })

  it('should translate Add Group title when SubAddGroup component is created', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(SubaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
