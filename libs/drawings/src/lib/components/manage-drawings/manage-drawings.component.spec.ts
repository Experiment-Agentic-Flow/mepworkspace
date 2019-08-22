import { ManageDrawingsComponent } from "./manage-drawings.component";
import { TestBed, async } from "@angular/core/testing";
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { StateService } from "../../application-services/state.service";
import { of } from "rxjs";
import { By } from "@angular/platform-browser";

describe('ManageDrawingComponent', () => {
  const stateServiceMock: StateService = <any>{};

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useValue: stateServiceMock }
      ],
      imports: [DevextremeTestDoublesModule],
      declarations: [ManageDrawingsComponent]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set the datasource to the list of physical drawings for the current estimate', async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;

    const emits = [];
    component.dataSource$.subscribe(value => emits.push(value));

    expect(emits[0]).toEqual(['drawing1', 'drawing2']);
  });

  it('should emit the physical drawings list when the save button is clicked', async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);

    fixture.detectChanges();
    await fixture.whenStable();

    const saveButton = fixture.debugElement.query(By.css('[data-test="save-changes"]')).nativeElement;
    const component = fixture.componentInstance;
    const instance = { getDataSource: () => { } };
    const dataSource = { items: () => { } };
    dataSource.items = jasmine.createSpy().and.returnValue(['drawing1', 'drawing2']);

    instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);

    component.dataGrid.instance = <any>instance;

    const saveSpy = spyOn(component.onSave, 'emit').and.callThrough();
    saveButton.dispatchEvent(new Event('click'));

    expect(saveSpy).toHaveBeenCalledWith(['drawing1', 'drawing2']);
  });

  it('should emit when the cancel button is clicked', async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);

    fixture.detectChanges();
    await fixture.whenStable();

    const cancelButton = fixture.debugElement.query(By.css('[data-test="cancel-changes"]')).nativeElement;
    const component = fixture.componentInstance;
    const cancelSpy = spyOn(component.onCancel, 'emit');
    cancelButton.dispatchEvent(new Event('click'));

    expect(cancelSpy).toHaveBeenCalled();
  });
});