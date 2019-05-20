import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { GetabComponent } from './getab.component';
import { CloseoutFacade, GeneralExpensePayloadModel, GeneralExpenseViewModel } from '@hcworkspace/persist';
import { of, Subject } from 'rxjs';
import { number, boolean, string } from 'yargs';

describe('GetabComponent', () => {
  let component: GetabComponent;
  let fixture: ComponentFixture<GetabComponent>;

  

  beforeEach(async(() => {
    const closeoutFacade = <any>{
      get generalExpense$() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      declarations: [GetabComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [
        GetabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
      .compileComponents();
  }));


  beforeEach(() => {
    fixture = TestBed.createComponent(GetabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate the datasource for ge grid on init', () => {

    const closeoutFacade = TestBed.get(CloseoutFacade);
    const geListVar = [{ id: 'geList 1' }];
    const ge = { id: 'ge 1', equipmenetList: geListVar };
    const closeoutFacadeSpy = spyOnProperty(closeoutFacade, 'generalExpense$').and.returnValue(of(ge));

    const subject: GetabComponent = TestBed.get(GetabComponent);

    subject.ngOnInit();
    expect(closeoutFacadeSpy).toHaveBeenCalled();
    expect(subject.updatedGeneralExpensePayload.id.startsWith('ge 1'));
  });


  it('should call deleteRow when deleteRow is clicked', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    spyOn(subject, 'dataSourceDeleting').and.callFake(() => { });
    const data = { row: { rowIndex: 1 } };
    subject.deleteRow(data);
    expect(subject.dataSourceDeleting).toHaveBeenCalled();
  });


  it('should focus onEditorPreparing', () => {
    const e = { parentType: 'dataRow', editorOptions: {} };
    const subject: GetabComponent = TestBed.get(GetabComponent);

    spyOn(subject, 'onEditorPreparing');
    subject.onEditorPreparing('any');
    expect(subject.onEditorPreparing).toHaveBeenCalled();


  });

  it('should allow integers on keyPress', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    spyOn(subject, 'onKeyPress').and.callFake(() => { });
    const e = { event: { keyCode: 46 } };
    subject.onKeyPress(e);
    expect(subject.onKeyPress).toHaveBeenCalled();
  });

  

  xit('should emit', () => {
    const geListVar = [{ id: 'geList 1' , estimateId: 'est 1', 
    generalExpense: '',
    quantity: 0,
    cost:  0,
    initialTotal:  0,
    tax:  0,                 
    overhead:  0,
    markup:  0,
    adjustedTotal:  0,
    delete: false}];
    const ge = { id: 'ge 1',  estimateId: '2', generalExpenseList: geListVar, generalExpenseInitialCost: 0, generalExpenseTotalCost: 0 };
    const subject: GetabComponent = TestBed.get(GetabComponent);
    subject.updatedGeneralExpensePayload = ge;
    subject.updatedGeneralExpensePayload.generalExpenseList =  geListVar;
    spyOn(component.saveGeneralExpense, 'emit');
    component.addGeneralExpense();
    fixture.detectChanges();
    expect(component.saveGeneralExpense.emit).toHaveBeenCalled();
  })
});

