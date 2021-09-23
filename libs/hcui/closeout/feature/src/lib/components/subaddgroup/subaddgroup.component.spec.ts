import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { ContractPayloadModel, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access'
import { SubaddgroupComponent } from './subaddgroup.component'
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SubaddgroupComponent', () => {
  let component: SubaddgroupComponent;
  let fixture: ComponentFixture<SubaddgroupComponent>;
  const closeoutFacadeStub = <any>{
    sub$: of(),
    savingSub$: of(false),
    updateSub() { },
    saveSub() { }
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
    translate() { },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SubaddgroupComponent],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [SubaddgroupComponent,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
      .compileComponents();
  }));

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
  })

  describe('addSubContractorGroupClick()', () => {
    it('should save', () => {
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

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('should NOT save if the contract model Id is set', () => {
      // Arrange
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: 'abc123' }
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

    it('should update', () => {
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

    it('should NOT update if the contract payload model has no Id', () => {
      // Arrange
      const dummyContractPayloadWithId = { ...dummyContractPayload, id: '' }
      component.contractPayloadModel = dummyContractPayloadWithId;
      component.subContractorGroupSingle = dummySubContractorGroupSingle;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const updateSpy = spyOn(closeoutFacadeStub, 'updateSub');

      // Act
      component.addSubContractorGroupClick();
      fixture.detectChanges();

      // Assert
      expect(updateSpy).not.toHaveBeenCalled();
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
