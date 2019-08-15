import { ManageDrawingsComponent } from "./manage-drawings.component";
import { TestBed, async, ComponentFixture } from "@angular/core/testing";
import { StateService } from "../../application-services/state.service";
import { of } from "rxjs";
import { By } from "@angular/platform-browser";

describe('ManageDrawingComponent', () => {
  const stateServiceMock: StateService = <any>{};

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useValue: stateServiceMock}
      ],
      declarations: [ManageDrawingsComponent]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;
    
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('Should set the datasource to the list of physical drawings for the current estimate', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.physicalDrawings$ = of(<any>['drawing1','drawing2']);
    const fixture = TestBed.createComponent(ManageDrawingsComponent);

    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.dataSource$.subscribe(value => emits.push(value));

    expect(emits).toEqual(['drawing1','drawing2']);
  });

  it('save: should emit the physical drawings list when the save button is clicked', () => {
    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    const instanceMock = {
      getDataSource: () =>{
        return {
          items: () => ['drawing1','drawing2']
        }
      }
    }

    const saveButton = fixture.debugElement.query(By.css('[data-test="save-changes"]')).nativeElement;
    const component = fixture.componentInstance;
    const dataGridMock = spyOnProperty(component.dataGrid, 'instance').and.returnValue(instanceMock);
    const saveSpy = spyOn(component.onSave, 'emit');
    saveButton.dispatchEvent(new Event('click'));
    
    expect(saveSpy).toHaveBeenCalledWith(['drawing1','drawing2']);
  });

  it('cancel should emit when the cancel button is clicked', () => {
    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();

    const cancelButton = fixture.debugElement.query(By.css('[data-test="cancel-changes"]')).nativeElement;
    const component = fixture.componentInstance;
    const cancelSpy = spyOn(component.onCancel, 'emit');
    cancelButton.dispatchEvent(new Event('click'));
    
    expect(cancelSpy).toHaveBeenCalled();
  });
  
});