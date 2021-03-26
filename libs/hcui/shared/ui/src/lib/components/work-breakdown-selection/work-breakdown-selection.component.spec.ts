import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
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

  it('onChanges should sort the items list alphabetically when a new wbs ndoe is created', () => {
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
    component.onChanges(newWbsNode);

    expect(component.items).toEqual(expectedWbsNode);
  });

  it('onChanges should not sort the items list alphabetically when an existing wbs node is selected', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const existingWbsNode: WbsNode = wbsMockData[0];
    const expectedWbsNode = wbsMockData;
    component.onChanges(existingWbsNode);

    expect(component.items).toEqual(expectedWbsNode);
  });

  it('onChanges should not sort the items list alphabetically when a clear change is detected', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const expectedWbsNode = wbsMockData;
    component.onChanges(null);

    expect(component.items).toEqual(expectedWbsNode);
  });

  it('should show manage wbs option when isFeatureBaseManageWBS is true', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = [];
    component.isFeatureBaseManageWBS = true;
    
    fixture.detectChanges();

    const manageWBSOption = fixture.debugElement.query(By.css('.ng-tag-label'));

    expect(manageWBSOption).toBeTruthy();
  });
});
