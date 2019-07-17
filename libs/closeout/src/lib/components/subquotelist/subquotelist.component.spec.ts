import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade, SubContractor } from '@hcworkspace/persist';
import { SubquotelistComponent } from './subquotelist.component';
import { MockComponent } from 'ng-mocks';
import { SubquoteComponent } from '../subquote/subquote.component';
import { of } from 'rxjs';

class SubContractorMock implements SubContractor{
  id: string;     name: string;
  subtotal: number;
  tax: number;
  markup: number;
  overhead: number;
  calculated: boolean;
  subContractors: import("../../../../../persist/src").SubContractor[];
  total: number;
  deleted: boolean;
  using:boolean;
  lumpSum: number;
  active: boolean;
}

describe('SubquotelistComponent', () => {
  let component: SubquotelistComponent;
  let fixture: ComponentFixture<SubquotelistComponent>;
  let closeoutFacadeStub: CloseoutFacade;


  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubquotelistComponent, MockComponent(SubquoteComponent) ],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubquotelistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
