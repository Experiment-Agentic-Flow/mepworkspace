import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SubquoteComponent } from './subquote.component';
import { ShareModule } from '@hcworkspace/share'
import { SubContractor } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
describe('SubquoteComponent', () => {
  let component: SubquoteComponent;
  let fixture: ComponentFixture<SubquoteComponent>;

  let foo: SubContractor;

  foo = {
    id: '',
    name: '',
    using: false,
    lumpSum: 0,
    deleted: false,
    active: false
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ShareModule, DevextremeTestDoublesModule, FormsModule],
 
      declarations: [SubquoteComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubquoteComponent);
    component = fixture.componentInstance;
    component.subContractor = foo;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
