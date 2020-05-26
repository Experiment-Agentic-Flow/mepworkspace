import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SubquoteComponent } from './subquote.component';
import { ShareModule } from '@hcworkspace/share'
import { SubContractor } from '@hcworkspace/data-models/estimate-models';
import { DxNumberBoxModule } from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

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
      imports: [ ShareModule, FormsModule, DxNumberBoxModule, TranslocoTestingModule ],

      declarations: [SubquoteComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubquoteComponent);
    component = fixture.componentInstance;
    component.subContractor = foo;
    component.currencySymbol$ = of("CHF");
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
