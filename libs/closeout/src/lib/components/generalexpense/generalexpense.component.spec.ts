import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { GeneralExpenseComponent } from './generalexpense.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { DxButtonModule } from 'devextreme-angular';
import { GeneralExpensePayloadModel } from '@hcworkspace/persist';
import { Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';

describe('GeneralExpenseComponent', () => {
  let component: GeneralExpenseComponent;
  let fixture: ComponentFixture<GeneralExpenseComponent>;
  let storeStub: Store<any>;

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    TestBed.configureTestingModule({
      imports: [NgxDatatableModule, HttpClientTestingModule, CommonModule, DxButtonModule],
      declarations: [ GeneralExpenseComponent ],
      providers: [
        { provide: Store, useFactory: () => storeStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralExpenseComponent);
    component = fixture.componentInstance;
    const geVar = new Observable<GeneralExpensePayloadModel>();
    component.generalExpense = geVar;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
