import { Directive, Input } from "@angular/core";
import { ManageDrawingsComponent } from "./manage-drawings.component";
import { TestBed, async } from "@angular/core/testing";
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { StateService } from "../../application-services/state.service";
import { of, ReplaySubject } from "rxjs";
import { By } from "@angular/platform-browser";
import { take } from "rxjs/operators";
import { PhysicalDrawing } from '@hcworkspace/persist';

describe('ManageDrawingComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: StateService, useValue: {
            selectedEstimateId$: of(),
            selectedEstimateLoaded$: of(),
            physicalDrawings$: of(),
            loadEstimate: () => { }
          }
        }],
      imports: [DevextremeTestDoublesModule],
      declarations: [
        ManageDrawingsComponent,
        BusyStubDirective
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display the busy indicator while the physical drawings are being loaded', () => {
    const stateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = <any>new ReplaySubject(1);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;

    const emits = [];
    component.showBusy$.subscribe(e => emits.push(e));

    stateService.selectedEstimateLoaded$.next(false);
    expect(emits[0]).toBeTruthy();

    stateService.selectedEstimateLoaded$.next(true);
    expect(emits[1]).toBeFalsy();
  });

  it('should set the datasource to the list of physical drawings for the current estimate', async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(true);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;

    const emits = [];
    component.dataSource$.subscribe(value => emits.push(value));

    expect(emits[0]).toEqual(['drawing1', 'drawing2']);
  });

  it('should only emit the list of physical drawings once the selected estimate is loaded', async () => {
    const stateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = new ReplaySubject(1);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;

    const emits = [];

    stateService.selectedEstimateLoaded$.next(false);
    component.dataSource$.subscribe(value => emits.push(value));

    expect(emits[0]).toEqual([]);

    stateService.selectedEstimateLoaded$.next(true);

    expect(emits[1]).toEqual(['drawing1', 'drawing2']);
  });

  it('should emit the physical drawings list when the save button is clicked', async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();

    const saveButton = fixture.debugElement.query(By.css('[data-test="save-changes"]')).nativeElement;   
    const instance = { saveEditData: () => Promise.resolve({}) };
    const dataSource = { items: () => { } };
    dataSource.items = jasmine.createSpy().and.returnValue(['drawing1', 'drawing2']);

    component.isValid=true;
    component.dataGrid.instance = <any>instance;
    
    spyOn(component.onSave, 'emit');
    saveButton.click();

    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.onSave.emit).toHaveBeenCalledWith(['drawing1', 'drawing2']);
  });

  it('should emit OnClose when the cancel button is clicked', async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);

    fixture.detectChanges();
    await fixture.whenStable();

    const cancelButton = fixture.debugElement.query(By.css('[data-test="cancel-changes"]')).nativeElement;
    const component = fixture.componentInstance;
    const cancelSpy = spyOn(component.onClose, 'emit');
    cancelButton.click();

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should pass row validation when editing a row that remains unique', async () => {
    // Arrange
    const stateService: StateService = TestBed.get(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'name-1', code: 'code-1' },
      { id: 'id-2', name: 'name-2', code: 'code' },
      { id: 'id-3', name: 'name-3', code: 'code' }
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const subject = fixture.componentInstance;
    const event = {
      isValid: true,
      oldData: { id: 'id-2', name: 'name-2', code: 'code-2' },
      newData: { name: 'edited-name' },
      key: 'id-2',
      element: {
        querySelector: () => { }
      }
    }

    // Act
    subject.onRowValidating(event);

    // Asssert
    expect(event.isValid).toEqual(true);
  });

  it('should fail row validation when editing a row that is no longer unique', async () => {
    // Arrange
    const stateService: StateService = TestBed.get(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'name-1', code: 'code-1' },
      { id: 'id-2', name: 'name-2', code: 'code' },
      { id: 'id-3', name: 'name-3', code: 'code' }
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const subject = fixture.componentInstance;
    const event = {
      isValid: true,
      oldData: { id: 'id-2', name: 'name-2', code: 'code' },
      newData: { name: 'name-3' },
      key: 'id-2',
      element: {
        querySelector: () => { }
      }
    }

    // Act
    subject.onRowValidating(event);

    // Asssert
    expect(event.isValid).toEqual(false);
  });

  it('should fail row validation if a new drawing name is empty', () => {

    // Arrange
    const stateService: StateService = TestBed.get(StateService);
    stateService.physicalDrawings$ = of([]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const subject = fixture.componentInstance;
    const event = {
      isValid: true,
      oldData: null,
      newData: { name: '' },
      key: 'id-1',
      element: {
        querySelector: () => { }
      }
    }

    // Act
    subject.onRowValidating(event);

// Asssert
    expect(event.isValid).toEqual(false);
  });
  it('should fail row validation if a new drawing name consists only of white space', () => {

    // Arrange
    const stateService: StateService = TestBed.get(StateService);
    stateService.physicalDrawings$ = of([]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const subject = fixture.componentInstance;
    const event = {
      isValid: true,
      oldData: null,
      newData: { name: '    ' },
      key: 'id-1',
      element: {
        querySelector: () => { }
      }
    }

    // Act
    subject.onRowValidating(event);

// Asssert
    expect(event.isValid).toEqual(false);
  });

  it('should fail row validation if a drawing name of an existing drawing is change to only white space', () => {

    // Arrange
    const stateService: StateService = TestBed.get(StateService);
    stateService.physicalDrawings$ = of([]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const subject = fixture.componentInstance;
    const event = {
      isValid: true,
      oldData: { id: 'id-2', name: 'name-2', code: 'code' },
      newData: { name: '    ' },
      key: 'id-1',
      element: {
        querySelector: () => { }
      }
    }

    // Act
    subject.onRowValidating(event);

// Asssert
    expect(event.isValid).toEqual(false);
  });

  it('should create a unique drawing name when Add button is clicked', async () => {
    const stateService: StateService = TestBed.get(StateService);

    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'New Drawing', code: 'code-1' },
      { id: 'id-3', name: 'New Drawing 2', code: 'code-2' }
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => { });

    const fixture = TestBed.createComponent(ManageDrawingsComponent);

    fixture.detectChanges();
    await fixture.whenStable();

    const addButton = fixture.debugElement.query(By.css('[data-test="add-drawing"]')).nativeElement;
    const component = fixture.componentInstance;
    addButton.click();

    let emits: PhysicalDrawing;
    component.localPhysicalDrawings$.pipe(take(1)).subscribe(pd => emits = pd[2]);
    expect(emits.name).toEqual('New Drawing 3');
  });
});