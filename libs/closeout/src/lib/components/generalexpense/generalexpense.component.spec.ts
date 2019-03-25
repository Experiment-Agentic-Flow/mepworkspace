import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { GeneralExpenseComponent } from './generalexpense.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { DxButtonModule } from 'devextreme-angular';
import { GeneralExpensePayloadModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

describe('GeneralExpenseComponent', () => {
  let component: GeneralExpenseComponent;
  let fixture: ComponentFixture<GeneralExpenseComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [NgxDatatableModule, HttpClientTestingModule, CommonModule, DxButtonModule],
      declarations: [ GeneralExpenseComponent ]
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
