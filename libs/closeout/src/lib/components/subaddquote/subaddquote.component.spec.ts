import { async, ComponentFixture, TestBed } from '@angular/core/testing';
 
import { SubaddquoteComponent } from './subaddquote.component';
import { CloseoutFacade, SubContractorGroup, SubContractor } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('SubaddquoteComponent', () => {
  let component: SubaddquoteComponent;
  let fixture: ComponentFixture<SubaddquoteComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {},
    saveSub() {},
    updateQuote() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ SubaddquoteComponent ],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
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
});
