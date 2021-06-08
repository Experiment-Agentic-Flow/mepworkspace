import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { NgSelectModule } from '@ng-select/ng-select';
import { translate, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { WorkBreakdownSelectionComponent } from './work-breakdown-selection.component';

describe('WorkBreakdownSelectionComponent', () => {
  let component: WorkBreakdownSelectionComponent;
  let fixture: ComponentFixture<WorkBreakdownSelectionComponent>;
  const wbsMockData = <any>[
    {
      nodeName: 'System 3',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure'
    },
    {
      nodeName: 'Office Area',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure'
    },
    {
      nodeName: 'Level 1',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure'
    }
  ];
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), NgSelectModule],
      declarations: [WorkBreakdownSelectionComponent]
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should sort the items list alphabetically', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;

    fixture.detectChanges();

    const sortedItems = <any>[
      {
        nodeName: 'Level 1',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'Office Area',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'System 3',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      }
    ];

    expect(component.items).toEqual(sortedItems);
  });

  it('onCreateNewWbs should return a new wbs node with node name set by user', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const nodeName = 'zorro';
    const expectedWbsNode: WbsNode = {
      id: null,
      nodeName: nodeName,
      treeId: null,
      forestId: null
    };
    const actualWbsNode: WbsNode = component.onCreateNewWbs(nodeName);

    expect(actualWbsNode).toEqual(expectedWbsNode);
  });

  it('wbs items should be sorted on ngOnChanges', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = <any>[
      {
        nodeName: 'System 3',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'Office Area',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'office area test',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'Level 1',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      }, 
      {
        nodeName: 'level 2',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
    ];;
    fixture.detectChanges();

    const sortedItems = <any>[
      {
        nodeName: 'Level 1',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'level 2',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'Office Area',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'office area test',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'System 3',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      }
    ];
    component.ngOnChanges();

    expect(component.items).toEqual(sortedItems);
  });
  fit('wbs items should be sorted after call on ngOnInit', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = <any>[
      {
        nodeName: 'BNode',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'ANode',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'DNode',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },
      {
        nodeName: 'CNode',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure'
      },

    ];;
    
    const sortedItems = sortItems(component.items)
    fixture.detectChanges();
    
    
    component.ngOnInit();

    expect(component.items).toEqual(sortedItems);
  });
  
  it('onChanges should sort the items list alphabetically when a new wbs node is created', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const newWbsNode: WbsNode = <any>{
      nodeName: 'Area 5',
      treeId: '',
      treeName: ''
    };
    const expectedWbsNode = [newWbsNode, ...wbsMockData];
    component.onNodeChange(newWbsNode);

    expect(component.items).toEqual(expectedWbsNode);
  });

  it('onChanges should not sort the items list alphabetically when an existing wbs node is selected', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const existingWbsNode: WbsNode = wbsMockData[0];
    const expectedWbsNode = wbsMockData;
    component.onNodeChange(existingWbsNode);

    expect(component.items).toEqual(expectedWbsNode);
  });

  it('onChanges should not sort the items list alphabetically when a clear change is detected', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const expectedWbsNode = wbsMockData;
    component.onNodeChange(null);

    expect(component.items).toEqual(expectedWbsNode);
  });

  it('should emit onManageWbsOptionClicked on onManageWbsClicked()', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    spyOn(component.onManageWbsOptionClicked, 'emit');

    component.onManageWbsClicked();

    expect(component.onManageWbsOptionClicked.emit).toHaveBeenCalled();
  });

  it('onNodeChange should emit the node if isEditMode is true', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    component.isEditMode = true;
    spyOn(component.itemChanged, 'emit');
    fixture.detectChanges();

    const wbsNode: WbsNode = wbsMockData[0];
    component.onNodeChange(wbsNode);

    expect(component.itemChanged.emit).toHaveBeenCalledWith(wbsNode);
  });

  it('onNodeChange should not emit the node if isEditMode is false', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    component.isEditMode = false;
    spyOn(component.itemChanged, 'emit');
    fixture.detectChanges();

    const wbsNode: WbsNode = wbsMockData[0];
    component.onNodeChange(wbsNode);

    expect(component.itemChanged.emit).not.toHaveBeenCalled();
  });

  it('The header text from "work breakdown section" should be "Work Breakdown"', () =>{

    const fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
  
    component.items = wbsMockData;
    const expectedHeader = 'Work Breakdown';

    const translation = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translation, 'translate');
    translationSpy.and.returnValue(expectedHeader);

    fixture.detectChanges();
   
    const selectedElement = fixture.debugElement.query(By.css('.wbs-title')).nativeElement;
    const actualheader = selectedElement.innerHTML;
    
    expect(actualheader).toEqual(expectedHeader);
  })

  it('The placeholder value from "work breakdown form" should be "Filter or add new tag"', () =>{

    const fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
  
    component.items = wbsMockData;
    const expectedPlaceholder = 'Filter or add new tag';

    const translation = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translation, 'translate');
    translationSpy.and.returnValue(expectedPlaceholder);

    fixture.detectChanges();

    const selectedElement = fixture.debugElement.query(By.css('.ng-placeholder')).nativeElement;
    const actualPlaceholder = selectedElement.innerHTML;
    
    expect(actualPlaceholder).toEqual(expectedPlaceholder);
  })
});

function sortItems(items: WbsNode[]): WbsNode[] {
  return items.sort((a, b) => (a.nodeName.toLowerCase() < b.nodeName.toLowerCase() ? -1 : 1));
}

