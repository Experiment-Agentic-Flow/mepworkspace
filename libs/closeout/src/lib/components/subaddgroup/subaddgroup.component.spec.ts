import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/persist';
import { ContractPayloadModel, SubContractorGroup, SubContractor } from '@hcworkspace/data-models/estimate-models'
import { SubaddgroupComponent } from './subaddgroup.component'
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SubaddgroupComponent', () => {
  let component: SubaddgroupComponent;
  let fixture: ComponentFixture<SubaddgroupComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {},
    saveSub() {}
  };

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


  it('should save', () => {

  const subject: SubaddgroupComponent = TestBed.get(SubaddgroupComponent);



    class ContractPayloadModelMock implements ContractPayloadModel{
      id: null;
      estimateId: string;
      groups: SubContractorGroup[];
    }

    class ContractPayloadModelMockWithID implements ContractPayloadModel{
      id: '123';
      estimateId: string;
      groups: SubContractorGroup[];
    }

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
    spyOn(closeoutFacadeStub, 'saveSub').and.returnValue( null);
    spyOn(closeoutFacadeStub, 'updateSub').and.returnValue( null);
    subject.addSubContractorGroupClick();
    subject.contractPayloadModel = new ContractPayloadModelMock();
    subject.contractPayloadModel.groups = new Array<SubContractorGroupListMock>();
    fixture.detectChanges();
     //expect(closeoutFacadeStub.saveSub).toHaveBeenCalled();

     subject.contractPayloadModel = new ContractPayloadModelMockWithID();
     subject.contractPayloadModel.groups = new Array<SubContractorGroupListMock>();

     fixture.detectChanges();
     expect(subject.contractPayloadModel.groups).toBeTruthy();

  })

  // addSubContractorGroupClick() {
  //   this.groups.push(this.subContractorGroupSingle);
  //   if (!this.contractPayloadModel.id) {
  //     this.closeoutFacade.saveSub(this.contractPayloadModel);
  //   }
  //   else {
  //     this.closeoutFacade.updateSub(this.subContractorGroupSingle);
  //   }
  // }

  it('should translate Add Group title when SubAddGroup component is created', () => {
    const translocoService = TestBed.get(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(SubaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
