import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { GetabComponent } from './getab.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('GetabComponent', () => {
 

  beforeEach(async(() => {

   

    const closeoutFacade = <any>{
      get generalExpense$() {
        return of();
      } 
    };

    TestBed.configureTestingModule({
      declarations: [ GetabComponent ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        GetabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

 

  it('should be created', () => {

    const subject:GetabComponent = TestBed.get(GetabComponent);
    expect (subject).toBeTruthy();
  });

  it('should populate the datasource for ge grid on init', () => {

    const closeoutFacade = TestBed.get(CloseoutFacade);
    const geListVar = [{ id: 'geList 1' }];
    const ge = { id: 'ge 1', equipmenetList: geListVar};
    const closeoutFacadeSpy = spyOnProperty(closeoutFacade, 'generalExpense$').and.returnValue(of(ge));

    const subject:GetabComponent = TestBed.get(GetabComponent);

    subject.ngOnInit();
    expect(closeoutFacadeSpy).toHaveBeenCalled();
    expect(subject.updatedGeneralExpensePayload.id.startsWith('ge 1'));
  });


  fit('should call deleteRow when deleteRow is clicked', ()=>{
    const subject:GetabComponent = TestBed.get(GetabComponent);
    spyOn(subject,'dataSourceDeleting').and.callFake(() => { });
    
    const data = {row: {rowIndex: 1}};
    
    subject.deleteRow(data);

    expect(subject.dataSourceDeleting).toHaveBeenCalled();
     
  })
});
