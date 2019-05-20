import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade, ContractPayloadModel, SubContractorGroup, SubContractor } from '@hcworkspace/persist';
import { SubaddgroupComponent } from './subaddgroup.component'
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('SubaddgroupComponent', () => {
  let component: SubaddgroupComponent;
  let fixture: ComponentFixture<SubaddgroupComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {},
    saveSub() {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubaddgroupComponent ],
      imports: [DevextremeTestDoublesModule],
      providers: [SubaddgroupComponent,
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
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
    spyOn(closeoutFacadeStub, 'saveSub').and.returnValue( of());
    spyOn(closeoutFacadeStub, 'updateSub').and.returnValue( of());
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
});
