import { ColumnChooserComponent } from './column-chooser.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, NO_ERRORS_SCHEMA } from '@angular/core';
import * as cdkDragDrop from '@angular/cdk/drag-drop';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { SectionModel } from '@hcworkspace/admin-assist-portal/shared/model';

jest.mock('@angular/cdk/drag-drop', () => {
  const originalModule = jest.requireActual('@angular/cdk/drag-drop');
  return {
    ...originalModule,
    moveItemInArray: jest.fn(),
  };
});

describe('ColumnChooserComponent', () => {
  let component: ColumnChooserComponent;
  let fixture: ComponentFixture<ColumnChooserComponent>;
  let translocoServiceStub: Partial<TranslocoService>;
  let sharedApiServiceStub: Partial<SharedApiService>;

  const mepGridMock = {
    gridOptions: {
      stateStoring: {
        storageKey: 'grid-storage-key'
      }
    },
    dxGrid: {
      columns: [
        { name: 'fixed-col', fixed: true, visible: true }
      ],
      instance: {
        state: jest.fn(),
        refresh: jest.fn(),
        beginUpdate: jest.fn(),
        endUpdate: jest.fn(),
        columnOption: jest.fn()
      }
    }
  };

  beforeEach(() => {
    sharedApiServiceStub = { 
      showModal: jest.fn(),
      onSubmit$: new Subject<void>().asObservable(),
      onCancel$: new Subject<void>().asObservable()
    } as Partial<SharedApiService>;

    translocoServiceStub = {
      translate: jest.fn()
    } as Partial<TranslocoService>;

    TestBed.configureTestingModule({
      declarations: [ColumnChooserComponent],
      imports: [],
      providers: [
        { provide: SharedApiService, useValue: sharedApiServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnChooserComponent);
    component = fixture.componentInstance;

    component.sections = [];
    component.openModalEvent = new EventEmitter<any>();
    
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should process columns and sections when openModalEvent emits', () => {
    const section = new SectionModel();
    section.id = 'sec-1';
    section.title = 'Section 1';
  
    const mockEvent = {
      columnChooserConfig: {
        mepGrid: 'test-grid',
        columns: [
          { id: '1', visible: true, visibleIndex: 2, caption: 'B', trueText: 'sec-1' },
          { id: '2', visible: true, visibleIndex: 1, caption: 'A', trueText: 'sec-1' },
          { id: '3', visible: false, visibleIndex: 3, caption: 'C', trueText: '0' }
        ],
        sections: [section]
      }
    } as any;

    component.ngOnInit();
    component.openModalEvent.emit(mockEvent);

    expect(component.isOpen).toBe(true);
    expect(component.mepGrid).toBe('test-grid');

    expect(component.sections[0].id).toBe("0");
    expect(component.sections[0].title).toBe("Selected Items to Display");
    expect(component.sections[0].columns.length).toBe(2);
    expect(component.sections[0].columns[0].trueText).toBe('sec-1');
    expect(component.showToolTip).toBe(false);

    const processedSection = component.sections[1];
    expect(processedSection.id).toBe('sec-1');
    expect(processedSection.columns[0].caption).toBe('A');
    expect(processedSection.numberOfVisibleColumns).toBe(2);
  });

  it('should show tooltip if only one column is visible', () => {
    const mockEvent = {
      columnChooserConfig: {
        columns: [{ id: '1', visible: true, visibleIndex: 1 }],
        sections: [],
        mepGrid: {}
      }
    } as any;

    component.ngOnInit();
    component.openModalEvent.next(mockEvent);

    expect(component.showToolTip).toBe(true);
  });

  it('should call moveItemInArray with correct parameters', () => {
    const moveItemSpy = jest.spyOn(cdkDragDrop, 'moveItemInArray');

    const mockData = ['Item 1', 'Item 2'];
    const mockEvent = {
      previousIndex: 0,
      currentIndex: 1,
      container: { data: mockData }
    } as any;

    component.drop(mockEvent);

    expect(moveItemSpy).toHaveBeenCalledWith(mockData, 0, 1);
  });

  it('should select all columns in section and add them to selectedItemsSection when checked is true', () => {
    const mockEvent = {
      detail: {
        target: { checked: true }
      }
    };

    component.showToolTip = false;
    component.sections = [
      { 
        id: '0', 
        title: 'Selected Items', 
        columns: [], 
        numberOfVisibleColumns: 0 
      } as any,
      { 
        id: 'sec-1', 
        title: 'Section 1', 
        columns: [
          { id: 'col1', visible: false },
          { id: 'col2', visible: false }
        ], 
        numberOfVisibleColumns: 0 
      } as any
    ];

    component.selectAll(mockEvent, 'sec-1');

    const currentSection = component.sections[1];
    const selectedSection = component.sections[0];

    expect(currentSection.columns.every(c => c.visible)).toBe(true);
    expect(currentSection.numberOfVisibleColumns).toBe(2);

    expect(selectedSection.columns.length).toBe(2);
    expect(selectedSection.numberOfVisibleColumns).toBe(2);
    expect(component.showToolTip).toBe(false);
  });

  it('should remove columns from selectedItemsSection when checked is false', () => {
    const col1 = { id: 'col1', visible: true };
    const col2 = { id: 'col2', visible: true };
    const col3 = { id: 'col3', visible: true };

    component.showToolTip = false;
    component.sections = [
      { 
        id: '0', 
        title: 'Selected Items', 
        columns: [], 
        numberOfVisibleColumns: 0 
      } as any,
      { 
        id: 'sec-1', 
        title: 'Section 1', 
        columns: [
          { id: 'col1', visible: false },
          { id: 'col2', visible: false }
        ], 
        numberOfVisibleColumns: 0 
      } as any
    ];

    component.sections[0].columns = [col1, col2, col3];
    component.sections[1].columns = [col1, col2];

    const mockEvent = {
      detail: {
        target: { checked: false }
      }
    };

    component.selectAll(mockEvent, 'sec-1');

    const selectedSection = component.sections[0];
    
    expect(selectedSection.columns).toContain(col3);
    expect(selectedSection.columns).not.toContain(col1);
    expect(selectedSection.columns.length).toBe(1);
    expect(component.showToolTip).toBe(true);
  });

  it('should force check back to true if no columns would remain visible', () => {
    component.showToolTip = false;
    component.sections = [
      { 
        id: '0', 
        title: 'Selected Items', 
        columns: [], 
        numberOfVisibleColumns: 0 
      } as any,
      { 
        id: 'sec-1', 
        title: 'Section 1', 
        columns: [
          { id: 'col1', visible: false },
          { id: 'col2', visible: false }
        ], 
        numberOfVisibleColumns: 0 
      } as any
    ];

    const col1 = { id: 'col1', visible: true };
    component.sections[0].columns = [col1];
    component.sections[1].columns = [col1];

    const mockTarget = { checked: false };
    const mockEvent = {
      detail: {
        target: mockTarget
      }
    };

    component.selectAll(mockEvent, 'sec-1');

    expect(mockTarget.checked).toBe(true);
    expect(col1.visible).toBe(true);
    expect(component.sections[0].columns.length).toBe(1);
  });

  it('should add item to selectedItemsSection when checked is true', () => {
    const mockEvent = {
      detail: { target: { checked: true } }
    };
    component.showToolTip = false;
    component.sections = [
      { 
        id: "0", 
        columns: [], 
        numberOfVisibleColumns: 0 
      },
      { 
        id: "sec-1", 
        columns: [
          { name: "colA", visible: false },
          { name: "colB", visible: false }
        ], 
        numberOfVisibleColumns: 0 
      }
    ] as any;

    component.selectItem(mockEvent, 'sec-1', 'colA');

    const selectedSection = component.sections[0];
    const currentSection = component.sections[1];

    expect(currentSection.columns[0].visible).toBe(true);
    expect(currentSection.numberOfVisibleColumns).toBe(1);

    expect(selectedSection.columns).toContain(currentSection.columns[0]);
    expect(selectedSection.numberOfVisibleColumns).toBe(1);
    expect(component.showToolTip).toBe(true);
  });

  it('should remove item from selectedItemsSection when checked is false', () => {
    const colA = { name: "colA", visible: true };
    const colB = { name: "colB", visible: true };

    component.showToolTip = false;
    component.sections = [
      { 
        id: "0", 
        columns: [], 
        numberOfVisibleColumns: 0 
      },
      { 
        id: "sec-1", 
        columns: [
          { name: "colA", visible: false },
          { name: "colB", visible: false }
        ], 
        numberOfVisibleColumns: 0 
      }
    ] as any;
    component.sections[0].columns = [colA, colB];
    component.sections[0].numberOfVisibleColumns = 2;
    component.sections[1].columns = [colA, colB];

    const mockEvent = {
      detail: { target: { checked: false } }
    };

    component.selectItem(mockEvent, 'sec-1', 'colA');

    const selectedSection = component.sections[0];
    expect(colA.visible).toBe(false);
    expect(selectedSection.columns.length).toBe(1);
    expect(selectedSection.columns[0].name).toBe('colB');
    expect(component.showToolTip).toBe(true);
  });

  it('should prevent deselecting the last item (safety check)', () => {
    const colA = { name: "colA", visible: true };
    component.sections = [
      { 
        id: "0", 
        columns: [], 
        numberOfVisibleColumns: 0 
      },
      { 
        id: "sec-1", 
        columns: [
          { name: "colA", visible: false },
          { name: "colB", visible: false }
        ], 
        numberOfVisibleColumns: 0 
      }
    ] as any;
    component.sections[0].columns = [colA];
    component.sections[0].numberOfVisibleColumns = 1;
    component.sections[1].columns = [colA];

    const mockTarget = { checked: false };
    const mockEvent = {
      detail: { target: mockTarget }
    };

    component.selectItem(mockEvent, 'sec-1', 'colA');

    expect(mockTarget.checked).toBe(true);
    expect(colA.visible).toBe(true);
    expect(component.sections[0].numberOfVisibleColumns).toBe(0);
  });

  it('should set showToolTip to false when more than one column is visible', () => {
    component.sections = [
      { 
        id: 'selected', 
        columns: [{ name: 'Col1', visible: true }], 
        numberOfVisibleColumns: 1 
      },
      { 
        id: 'section-1', 
        columns: [{ name: 'Col2', visible: false }], 
        numberOfVisibleColumns: 0 
      }
    ] as any;
  
    const mockEvent = {
      detail: {
        target: { checked: true } 
      }
    };

    component.selectItem(mockEvent, 'section-1', 'Col2');

    expect(component.sections[0].numberOfVisibleColumns).toBe(2);
    expect(component.showToolTip).toBe(false);
  });

  it('should return true if some (but not all) columns are visible', () => {
    const mockSection = {
      columns: [
        { visible: true },
        { visible: false },
        { visible: true }
      ],
      numberOfVisibleColumns: 0
    };

    const result = component.isSelectAllIndeterminate(mockSection);

    expect(result).toBe(true);
    expect(mockSection.numberOfVisibleColumns).toBe(2);
  });

  it('should return false if all columns are visible', () => {
    const mockSection = {
      columns: [
        { visible: true },
        { visible: true }
      ],
      numberOfVisibleColumns: 0
    };

    const result = component.isSelectAllIndeterminate(mockSection);

    expect(result).toBe(false);
    expect(mockSection.numberOfVisibleColumns).toBe(2);
  });

  it('should return false if no columns are visible', () => {
    const mockSection = {
      columns: [
        { visible: false },
        { visible: false }
      ],
      numberOfVisibleColumns: 0
    };

    const result = component.isSelectAllIndeterminate(mockSection);

    expect(result).toBe(false);
    expect(mockSection.numberOfVisibleColumns).toBe(0);
  });

  it('should return false if the columns array is empty', () => {
    const mockSection = {
      columns: [],
      numberOfVisibleColumns: 0
    };

    const result = component.isSelectAllIndeterminate(mockSection);

    expect(result).toBe(false);
    expect(mockSection.numberOfVisibleColumns).toBe(0);
  });

  it('should close the modal and open the info modal', () => {
    let sharedApiService = TestBed.inject(SharedApiService);
    let translocoService = TestBed.inject(TranslocoService);
    let showModalSpy = jest.spyOn(sharedApiService, 'showModal');

    const translations: Record<string, string> = {
      'shared.infoModal.title': 'Fake Title',
      'shared.infoModal.subtitle': 'Fake Message',
      'shared.infoModal.confirmBtn': 'Confirm'
    };

    jest.spyOn(translocoService, 'translate').mockImplementation(
      (key: string) => translations[key] ?? key
    );

    component.onResetClick();

    expect(component.isOpen).toBe(false);
    expect(showModalSpy).toHaveBeenCalledWith({
      id: 'infoModal',
      title: 'Fake Title',
      subtitle: 'Fake Message',
      primaryBtnText: 'Confirm',
      secondaryBtnText: 'Cancel',
      useEvents: true,
      width: "475"
    });
  });

  it('should clear storage, reset grid state and empty sections', () => {
    let subject = new Subject<void>();
    let sharedApiService = TestBed.inject(SharedApiService);
    sharedApiService.onSubmit$ = subject.asObservable();
      
    fixture = TestBed.createComponent(ColumnChooserComponent);
    component = fixture.componentInstance;
    component.mepGrid = mepGridMock as any;
    component.sections = [{ id: '1' }, { id: '2' }] as any;
    jest.spyOn(Storage.prototype, 'removeItem');

    fixture.detectChanges();
    subject.next();

    expect(localStorage.removeItem).toHaveBeenCalledWith('grid-storage-key');
    expect(component.mepGrid.dxGrid.instance.state).toHaveBeenCalledWith(null);
    expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    expect(component.sections.length).toBe(0);
    expect(component.sections).toEqual([]);
  });

  it('should set isOpen to true when onCancelEvent was called', () => {
    let subject = new Subject<void>();
    let sharedApiService = TestBed.inject(SharedApiService);
    sharedApiService.onCancel$ = subject.asObservable();

    fixture = TestBed.createComponent(ColumnChooserComponent);
    component = fixture.componentInstance;
    component.isOpen = false;

    fixture.detectChanges();
    subject.next();

    expect(component.isOpen).toBe(true);
  });

  it('should process columns, update grid options and save to localStorage', () => {
    component.mepGrid = mepGridMock as any;
    component.isOpen = true;
    component.sections = [
      {
        columns: [
          { name: 'col1', visible: true, visibleIndex: 5 },
          { name: 'col2', visible: false, visibleIndex: 10 }
        ]
      } as any
    ];

    const mockState = { columns: [] };
    jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(JSON.stringify(mockState));
    jest.spyOn(Storage.prototype, 'setItem');

    component.onSubmitClick();

    expect(component.mepGrid.dxGrid.instance.beginUpdate).toHaveBeenCalled();
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('fixed-col', 'visibleIndex', 0);
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('col1', 'visible', true);
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('col1', 'visibleIndex', 1);
    expect(component.mepGrid.dxGrid.instance.endUpdate).toHaveBeenCalled();
    expect(localStorage.getItem).toHaveBeenCalledWith('grid-storage-key');

    const savedData = JSON.parse((localStorage.setItem as jest.Mock).mock.calls[0][1]);
    
    expect(savedData.columns.find((c: any) => c.name === 'col1')).not.toHaveProperty('visibleIndex');
    expect(component.isOpen).toBe(false);
    expect(component.sections.length).toBe(0);
  });

  it('should set isOpen to false and sections to empty array when onPanelCloseClicked was called', () => {
    component.isOpen = true;
    component.sections = [{ id: '1' }, { id: '2' }] as any;

    component.onPanelCloseClicked();

    expect(component.isOpen).toBe(false);
    expect(component.sections.length).toBe(0);
  });
});