import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/persist';
import { SubquotelistComponent } from './subquotelist.component';
import { MockComponent } from 'ng-mocks';
import { SubquoteComponent } from '../subquote/subquote.component';
import { of } from 'rxjs';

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
