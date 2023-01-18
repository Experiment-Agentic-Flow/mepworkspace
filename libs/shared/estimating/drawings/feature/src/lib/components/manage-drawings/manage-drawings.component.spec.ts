import { Directive, Input } from '@angular/core';
import { fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ManageDrawingsComponent } from './manage-drawings.component';

describe('ManageDrawingComponent', () => {
  @Directive({ selector: '[mepSpinner]' })
  class MepSpinnerDirectiveStub {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: StateService,
          useValue: {
            selectedEstimateId$: of(),
            selectedEstimateLoaded$: of(),
            physicalDrawings$: of(),
            loadEstimate: () => {},
            canDeleteDrawing: () => {},
          },
        },
      ],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [ManageDrawingsComponent, MepSpinnerDirectiveStub],
    }).compileComponents();
  }));

  it('should create', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display the busy indicator while the physical drawings are being loaded', () => {
    const stateService = TestBed.inject(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = <any>new ReplaySubject(1);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;

    const emits = [];
    component.showBusy$.subscribe((e) => emits.push(e));

    (<any>stateService.selectedEstimateLoaded$).next(false);
    expect(emits[0]).toBeTruthy();

    (<any>stateService.selectedEstimateLoaded$).next(true);
    expect(emits[1]).toBeFalsy();
  });

  it('should set the datasource to the list of physical drawings for the current estimate', async () => {
    const stateService: StateService = TestBed.inject(StateService);

    stateService.physicalDrawings$ = of(<any>[
      { id: 0, name: 'drawing1' },
      { id: 1, name: 'drawing2' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(true);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;

    const emits = [];
    component.dataSource$.subscribe((value) => emits.push(value));

    expect(emits[0]).toEqual([
      { id: 0, name: 'drawing1' },
      { id: 1, name: 'drawing2' },
    ]);
  });

  it('should only emit the list of physical drawings once the selected estimate is loaded', async () => {
    const stateService = TestBed.inject(StateService);

    stateService.physicalDrawings$ = of(<any>[
      { id: 0, name: 'drawing1' },
      { id: 1, name: 'drawing2' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = new ReplaySubject(1);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const emits = [];

    (<any>stateService.selectedEstimateLoaded$).next(false);
    component.dataSource$.subscribe((value) => emits.push(value));

    expect(emits[0]).toEqual([]);

    (<any>stateService.selectedEstimateLoaded$).next(true);

    expect(emits[1]).toEqual([
      { id: 0, name: 'drawing1' },
      { id: 1, name: 'drawing2' },
    ]);
  });

  it('should emit the physical drawings list when the save button is clicked', fakeAsync(async () => {
    const stateService: StateService = TestBed.inject(StateService);

    stateService.physicalDrawings$ = of(<any>[
      { id: '0', name: 'drawing1' },
      { id: '1', name: 'drawing2' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const saveButton = fixture.debugElement.query(By.css('[data-test="save-changes"]')).nativeElement;
    const instance = {
      saveEditData: () => Promise.resolve({}),
      hasEditData: () => false,
    };
    const dataSource = { items: () => {} };
    dataSource.items = jasmine.createSpy().and.returnValue([
      { id: '0', name: 'drawing1' },
      { id: '1', name: 'drawing2' },
    ]);

    component.dataGrid.instance = <any>instance;

    const saveSpy = spyOn(component.saveClicked, 'emit').and.callThrough();
    await saveButton.click();
    flush();

    expect(saveSpy).toHaveBeenCalledWith([
      { id: '0', name: 'drawing1' },
      { id: '1', name: 'drawing2' },
    ] as PhysicalDrawing[]);
  }));

  it('should emit OnClose when the cancel button is clicked', async () => {
    const stateService: StateService = TestBed.inject(StateService);

    stateService.physicalDrawings$ = of(<any>['drawing1', 'drawing2']);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const cancelButton = fixture.debugElement.query(By.css('[data-test="cancel-changes"]')).nativeElement;
    const component = fixture.componentInstance;
    const cancelSpy = spyOn(component.cancelClicked, 'emit');
    cancelButton.click();

    expect(cancelSpy).toHaveBeenCalled();
  });

  describe('Validation', () => {
    it('should pass when editing a row that remains unique', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of([
        { id: 'id-1', name: 'name-1', code: 'code-1' },
        { id: 'id-2', name: 'name-2', code: 'code' },
        { id: 'id-3', name: 'name-3', code: 'code' },
      ]);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.selectedEstimateLoaded$ = of(false);
      stateService.loadEstimate = () => {};

      const fixture = TestBed.createComponent(ManageDrawingsComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        isValid: false,
        key: 'id-2',
        newData: { name: 'edited-name' },
        oldData: { name: 'name-2', code: 'code' },
      };

      // Act
      subject.onRowValidating(eventData);

      // Assert
      expect(eventData.isValid).toEqual(true);
    });

    it('should fail when modifying the name to one that already exists and the codes are the same, including whitespaces', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of([
        { id: 'id-1', name: 'drawing-1', code: 'code' },
        { id: 'id-2', name: 'drawing-2', code: 'code' },
      ]);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.selectedEstimateLoaded$ = of(false);
      stateService.loadEstimate = () => {};

      const fixture = TestBed.createComponent(ManageDrawingsComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        isValid: true,
        key: 'id-2',
        newData: { name: ' drawing-1 ' },
        oldData: { name: 'drawing-2', code: 'code' },
      };

      // Act
      subject.onRowValidating(eventData);

      // Assert
      expect(eventData.isValid).toEqual(false);
    });

    it('should fail when the name is empty', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of([{ id: 'id-1', name: 'name-X', code: 'code-1' }]);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.selectedEstimateLoaded$ = of(false);
      stateService.loadEstimate = () => {};

      const fixture = TestBed.createComponent(ManageDrawingsComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        isValid: true,
        key: 'id-1',
        newData: { name: '', code: '' },
      };

      // Act
      subject.onRowValidating(eventData);

      // Assert
      expect(eventData.isValid).toEqual(false);
    });

    it('should fail when the name is only whitespace', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of([{ id: 'id-1', name: 'name-X', code: 'code-1' }]);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.selectedEstimateLoaded$ = of(false);
      stateService.loadEstimate = () => {};

      const fixture = TestBed.createComponent(ManageDrawingsComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        isValid: true,
        key: 'id-1',
        newData: { name: '  ', code: '' },
      };

      // Act
      subject.onRowValidating(eventData);

      // Assert
      expect(eventData.isValid).toEqual(false);
    });

    it('should fail when modifying the code to one that already exists and the names are the same, including whitespaces', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of([
        { id: 'id-1', name: 'drawing-X', code: 'code' },
        { id: 'id-2', name: 'drawing-X', code: '' },
      ]);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.selectedEstimateLoaded$ = of(false);
      stateService.loadEstimate = () => {};

      const fixture = TestBed.createComponent(ManageDrawingsComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        isValid: true,
        key: 'id-2',
        newData: { code: ' code ' },
        oldData: { name: 'drawing-X', code: '' },
      };

      // Act
      subject.onRowValidating(eventData);

      // Assert
      expect(eventData.isValid).toEqual(false);
    });

    it('should fail when blanking the code and blank codes already exists where the names are the same, including whitespaces', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of([
        { id: 'id-1', name: 'drawing-X', code: '' },
        { id: 'id-2', name: 'drawing-X', code: '1' },
      ]);
      stateService.selectedEstimateId$ = of('estimate-id');
      stateService.selectedEstimateLoaded$ = of(false);
      stateService.loadEstimate = () => {};

      const fixture = TestBed.createComponent(ManageDrawingsComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        isValid: true,
        key: 'id-2',
        newData: { code: ' ' },
        oldData: { name: 'drawing-X', code: '1' },
      };

      // Act
      subject.onRowValidating(eventData);

      // Assert
      expect(eventData.isValid).toEqual(false);
    });
  });

  it('should trim white space from front and end of name value on row updating', () => {
    // Arrange
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const subject = fixture.componentInstance;
    const event = {
      isValid: true,
      oldData: null,
      newData: { name: '    test     ' },
      key: 'id-1',
      element: {
        querySelector: () => {},
      },
    };

    // Act
    subject.onRowUpdating(event);

    // Asssert
    expect(event.newData.name).toEqual('test');
  });

  it('should trim white space from front and end of code value on row updating', () => {
    // Arrange
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const subject = fixture.componentInstance;
    const event = {
      isValid: true,
      oldData: null,
      newData: { code: '    code     ' },
      key: 'id-1',
      element: {
        querySelector: () => {},
      },
    };

    // Act
    subject.onRowUpdating(event);

    // Asssert
    expect(event.newData.code).toEqual('code');
  });

  it('should create a unique drawing name when Add button is clicked', async () => {
    const stateService: StateService = TestBed.inject(StateService);

    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'New drawing', code: 'code-1' },
      { id: 'id-3', name: 'New drawing 2', code: 'code-2' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    component.addDrawing();

    let emits: PhysicalDrawing;
    component.localPhysicalDrawings$.pipe(take(1)).subscribe((pd) => (emits = pd[2]));
    expect(emits.name).toEqual('New drawing 3');
  });

  it('should delete the correct drawing regardless of the current sort order', async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'Drawing-1', code: 'code-1' },
      { id: 'id-2', name: 'Drawing-2', code: 'code-2' },
      { id: 'id-3', name: 'Drawing-3', code: 'code-3' },
    ]);
    stateService.selectedEstimateLoaded$ = of(true);
    stateService.canDeleteDrawing = () => of(true);

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const mockGridInstance = {
      deleteRow: jasmine.createSpy('deleteRow'),
      saveEditData: () => Promise.resolve({}),
    };

    component.dataGrid = <any>{ instance: mockGridInstance };

    const data = { row: { rowIndex: 0, data: { id: 'id-3', name: 'Drawing-3', code: 'code-3' } } }; // Grid event args when ordered by name desc. i.e rowIndex 0 = drawing 3 not drawing 1.
    await component.deleteRow(data, {});

    const emits = [];
    component.localPhysicalDrawings$.subscribe((drawings) => emits.push(drawings));

    expect(mockGridInstance.deleteRow).toHaveBeenCalledWith(0);
    expect(emits[0]).toEqual([
      { id: 'id-1', name: 'Drawing-1', code: 'code-1' },
      { id: 'id-2', name: 'Drawing-2', code: 'code-2' },
    ]);
  });

  it('should delete the given grid row when delete button is clicked on drawing w/o takeoff', async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'Drawing-1', code: 'code-1' },
      { id: 'id-2', name: 'Drawing-2', code: 'code-2' },
      { id: 'id-3', name: 'Drawing-3', code: 'code-3' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});
    stateService.canDeleteDrawing = () => of(true);

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    const fakeEvent = {
      stopPropagation: function () {},
    };
    const instance = {
      getDataSource: () => {},
      deleteRow() {},
      saveEditData: () => Promise.resolve({}),
    };
    const dataSource = { items: () => {} };
    dataSource.items = jasmine.createSpy().and.returnValue(component.localPhysicalDrawings$.value);
    instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);
    component.dataGrid.instance = <any>instance;

    const spy = spyOn(component, 'checkIfDrawingInUse').and.callThrough();

    const data = { row: { rowIndex: 1, data: { id: 'id-2', name: 'Drawing-2', code: 'code-2' } } };
    await component.deleteRow(data, fakeEvent);
    expect(component.checkIfDrawingInUse).toHaveBeenCalled();

    expect(await spy).toHaveBeenCalledWith({ id: 'id-2', name: 'Drawing-2', code: 'code-2' }, false);

    const drawing = component.localPhysicalDrawings$.value[1];
    expect(drawing.name).toEqual('Drawing-3');
  });

  it('should NOT delete the given grid row when delete button is clicked on drawing with takeoff', async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'Drawing-1', code: 'code-1' },
      { id: 'id-2', name: 'Drawing-2', code: 'code-2' },
      { id: 'id-3', name: 'Drawing-3', code: 'code-3' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});
    stateService.canDeleteDrawing = () => of(false);

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    const fakeEvent = {
      stopPropagation: function () {},
    };
    const instance = {
      getDataSource: () => {},
      deleteRow() {},
      saveEditData: () => Promise.resolve({}),
    };
    const dataSource = { items: () => {} };
    dataSource.items = jasmine.createSpy().and.returnValue(component.localPhysicalDrawings$.value);
    instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);
    component.dataGrid.instance = <any>instance;

    const spy = spyOn(component, 'checkIfDrawingInUse').and.callThrough();

    const data = { row: { rowIndex: 1, data: { id: 'id-2', name: 'Drawing-2', code: 'code-2' } } };
    await component.deleteRow(data, fakeEvent);
    expect(component.checkIfDrawingInUse).toHaveBeenCalled();

    expect(await spy).toHaveBeenCalledWith({ id: 'id-2', name: 'Drawing-2', code: 'code-2' }, false);

    const drawing = component.localPhysicalDrawings$.value[1];
    expect(drawing.name).toEqual('Drawing-2');
  });

  it('should check for any deleted drawings with takeoff when the save button is clicked', fakeAsync(async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'Drawing-1', code: 'code-1' },
      { id: 'id-2', name: 'Drawing-2', code: 'code-2' },
      { id: 'id-3', name: 'Drawing-3', code: 'code-3' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});
    stateService.canDeleteDrawing = () => of(true);

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const fakeEvent = {
      stopPropagation: function () {},
    };
    const instance = {
      getDataSource: () => {},
      deleteRow() {},
      saveEditData: () => Promise.resolve({}),
      hasEditData: () => false,
    };
    const dataSource = { items: () => {} };
    dataSource.items = jasmine.createSpy().and.returnValue(component.localPhysicalDrawings$.value);
    instance.getDataSource = jasmine.createSpy().and.callFake(() => dataSource);
    component.dataGrid.instance = <any>instance;

    const data = { row: { rowIndex: 1, data: { id: 'id-2', name: 'Drawing-2', code: 'code-2' } } };
    await component.deleteRow(data, fakeEvent);
    await component.deleteRow(data, fakeEvent);

    const spy = spyOn(component, 'checkIfDrawingInUse').and.callThrough();
    await component.save();
    flush();
    expect(spy).toHaveBeenCalledTimes(2);
  }));

  it('should trigger an alert if drawingInUse is true and saving is true', fakeAsync(async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'Drawing-1', code: 'code-1' },
      { id: 'id-2', name: 'Drawing-2', code: 'code-2' },
      { id: 'id-3', name: 'Drawing-3', code: 'code-3' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});
    stateService.canDeleteDrawing = () => of(false);

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const alertSpy = (component.dialogFns.alert = jasmine.createSpy('alert'));

    await component.checkIfDrawingInUse({ id: 'id-1', name: 'Drawing-1', code: 'code-1' } as PhysicalDrawing, true);
    fixture.detectChanges();
    expect(alertSpy).toHaveBeenCalled();
    flush();
  }));

  it('should return false if passed in drawing.id is in newDrawingIds', fakeAsync(async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'New drawing', code: 'code-1' },
      { id: 'id-3', name: 'New drawing 2', code: 'code-2' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});
    stateService.canDeleteDrawing = () => of(true);

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.addDrawing();

    let emits: PhysicalDrawing;
    component.localPhysicalDrawings$.pipe(take(1)).subscribe((pd) => (emits = pd[2]));

    const inUse = await component.checkIfDrawingInUse(emits, true);

    expect(inUse).toEqual(false);
    expect(emits.name).toEqual('New drawing 3');
    flush();
  }));

  it('should return true if a deleted drawing is in use', fakeAsync(async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.physicalDrawings$ = of([{ id: 'id-1', name: 'New drawing', code: 'code-1' }]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});
    stateService.canDeleteDrawing = () => of(true);

    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const mockGridInstance = {
      deleteRow: jasmine.createSpy('deleteRow'),
      saveEditData: () => Promise.resolve({}),
    };

    component.dataGrid = <any>{ instance: mockGridInstance };

    const data = { row: { rowIndex: 0, data: { id: 'id-3', name: 'Drawing-3', code: 'code-3' } } };
    await component.deleteRow(data, {});

    const checkSpy = spyOn(component, 'checkIfDrawingInUse').and.returnValue(Promise.resolve(true));
    const inUse = await component.anyDeletedDrawingsInUse();

    expect(checkSpy).toHaveBeenCalled();
    expect(inUse).toEqual(true);
    flush();
  }));

  it('should select element onEditorPreparing', () => {
    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);
    spyOn(mockEl, 'select');

    const fakeEl = {
      parentType: 'dataRow',
      editorOptions: { onFocusIn: mockParentEl },
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeTruthy();
    expect(mockEl.selectionStart).toEqual(8);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  it('onContentReady should set added to false if true', fakeAsync(() => {
    const fixture = TestBed.createComponent(ManageDrawingsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    const stateService: StateService = TestBed.inject(StateService);

    stateService.physicalDrawings$ = of([
      { id: 'id-1', name: 'New drawing', code: 'code-1' },
      { id: 'id-3', name: 'New drawing 2', code: 'code-2' },
    ]);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.selectedEstimateLoaded$ = of(false);
    stateService.loadEstimate = jasmine.createSpy().and.callFake(() => {});

    const dataSource = { items: () => {} };
    dataSource.items = jasmine.createSpy().and.returnValue([
      { id: 0, name: 'drawing1' },
      { id: 1, name: 'drawing2' },
    ]);

    const dxElement = {};

    const instance = {
      saveEditData: () => Promise.resolve({}),
      hasEditData: () => false,
      totalCount: () => dataSource.items.length,
      getCellElement: () => dxElement,
      focus: () => null,
      editCell: () => null,
    };

    component.dataGrid.instance = <any>instance;

    component.added = true;
    component.onContentReady({});
    tick(700);

    expect(component.added).toEqual(false);
  }));
});
