import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgrouplistComponent } from './subgrouplist.component';
import { MockComponent } from 'ng-mocks';
import { SubaddgroupComponent } from '../subaddgroup/subaddgroup.component';
import { SubgroupComponent } from '../subgroup/subgroup.component';
import { SubaddquoteComponent } from '../subaddquote/subaddquote.component';
import { SubquotelistComponent } from '../subquotelist/subquotelist.component';
import { SubgroupfooterComponent } from '../subgroupfooter/subgroupfooter.component';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('SubgrouplistComponent', () => {
  let component: SubgrouplistComponent;
  let fixture: ComponentFixture<SubgrouplistComponent>;
  let closeoutFacadeStub: CloseoutFacade;


  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
      declarations: [ SubgrouplistComponent,
      MockComponent(SubaddgroupComponent),
      MockComponent(SubgroupComponent),
      MockComponent(SubaddquoteComponent),
      MockComponent(SubquotelistComponent),
      MockComponent(SubgroupfooterComponent)
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgrouplistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should call footerDataChange', () => {
   class SubContractorGroupMock implements SubContractorGroup{
     id: string;     name: string;
     subtotal: number;
     tax: number;
     markup: number;
     overhead: number;
     calculated: boolean;
     subContractors: import("../../../../../persist/src").SubContractor[];
     total: number;
     deleted: boolean;
   }

   const subContractorGroupModel = new SubContractorGroupMock();
   spyOn(closeoutFacadeStub, 'updateSub');
   component.footerDataChange(subContractorGroupModel);
   expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call beginEdit', () => {
    class SubContractorGroupMock implements SubContractorGroup{
      id: string;     name: string;
      subtotal: number;
      tax: number;
      markup: number;
      overhead: number;
      calculated: boolean;
      subContractors: import("../../../../../persist/src").SubContractor[];
      total: number;
      deleted: boolean;
    }
 
    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.name = 'test';
    component.beginEdit(subContractorGroupModel);
    expect(component.currentlyEditingSubContractorGroup).toEqual(subContractorGroupModel);
    expect(component.currentlyEditingSubContractorGroup.name).toEqual('test');
  });


  it('should delete SubGroup', () => {
    class SubContractorGroupMock implements SubContractorGroup{
      id: string;     name: string;
      subtotal: number;
      tax: number;
      markup: number;
      overhead: number;
      calculated: boolean;
      subContractors: import("../../../../../persist/src").SubContractor[];
      total: number;
      deleted: boolean;
    }
   const e = '';
    const subContractorGroupModel = new SubContractorGroupMock();
    spyOn(closeoutFacadeStub, 'updateSub');
    component.deleteSubGroup(e,2,subContractorGroupModel);
    expect(subContractorGroupModel.deleted).toEqual(true);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
   });

   


  // beginEdit(subContractorGroup: SubContractorGroup) {
  //   this.currentlyEditingSubContractorGroup = subContractorGroup;
  //   this.originalSubContractorGroupName = subContractorGroup.name;
  // }
   
});
