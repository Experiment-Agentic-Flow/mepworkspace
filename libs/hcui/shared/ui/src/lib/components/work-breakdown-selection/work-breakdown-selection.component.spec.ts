import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSet } from '../../models/wbs-set.model';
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

  it('onCreateNewWbs should return a new wbs set with node name set by user', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const nodeName = 'zorro';
    const expectedWbsSet: WbsSet = {
      nodeId: '',
      nodeName: nodeName,
      treeId: '',
      treeName: '',
      forestId: '',
      context: ''
    };
    const actualWbsSet: WbsSet = component.onCreateNewWbs(nodeName);

    expect(actualWbsSet).toEqual(expectedWbsSet);
  });

  it('onChanges should sort the items list alphabetically when a new wbs set is created', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const newWbsSet: WbsSet = <any>{
      nodeName: 'Area 5',
      treeId: '',
      treeName: ''
    };
    const expectedWbsSet = [newWbsSet, ...wbsMockData];
    component.onChanges(newWbsSet);

    expect(component.items).toEqual(expectedWbsSet);
  });

  it('onChanges should not sort the items list alphabetically when an existing wbs set is selected', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const existingWbsSet: WbsSet = wbsMockData[0];
    const expectedWbsSet = wbsMockData;
    component.onChanges(existingWbsSet);

    expect(component.items).toEqual(expectedWbsSet);
  });

  it('onChanges should not sort the items list alphabetically when a clear change is detected', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    component.items = wbsMockData;
    fixture.detectChanges();

    const expectedWbsSet = wbsMockData;
    component.onChanges(null);

    expect(component.items).toEqual(expectedWbsSet);
  });
});
