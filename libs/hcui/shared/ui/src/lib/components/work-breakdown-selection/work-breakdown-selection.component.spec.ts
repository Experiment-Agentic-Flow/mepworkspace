import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { NgSelectModule, NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WorkBreakdownSelectionComponent } from './work-breakdown-selection.component';
import { using } from 'jasmine-test-cases';

describe('WorkBreakdownSelectionComponent', () => {
  let component: WorkBreakdownSelectionComponent;
  let fixture: ComponentFixture<WorkBreakdownSelectionComponent>;
  const wbsMockData = <any>[
    {
      nodeName: 'System 3',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'office area test',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'Office Area',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'level 2',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'Level 1',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
  ];

  const sortedItems = <any>[
    {
      nodeName: 'Level 1',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'level 2',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'Office Area',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'office area test',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
    {
      nodeName: 'System 3',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
    },
  ];

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), NgSelectModule],
      declarations: [WorkBreakdownSelectionComponent],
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

    expect(component.items).toEqual(sortedItems);
  });

  describe('onCreateNewWbs', () => {
    it('should return a new wbs node with node name set by user', () => {
      fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
      component = fixture.componentInstance;
      component.items = wbsMockData;
      fixture.detectChanges();

      const nodeName = 'zorro';
      const expectedWbsNode: WbsNode = {
        id: null,
        nodeName: nodeName,
        treeId: null,
        forestId: null,
        deleted: false,
      };

      const actualWbsNode: WbsNode = component.onCreateNewWbs(nodeName);

      expect(actualWbsNode).toEqual(expectedWbsNode);
    });

    using
      .cases(['Level 1', 'Level 1 ', ' Level 1', ' Level 1 '])
      .it(
        'should set the selectedItem with an existing wbs node name if trim of the node name set by user is found in items list',
        (nodeName) => {
          fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
          component = fixture.componentInstance;

          component.items = wbsMockData;
          fixture.detectChanges();

          const createdWbsNode: WbsNode = component.onCreateNewWbs(nodeName);

          expect(component.selectedItem).toEqual(wbsMockData[0]);
        }
      );

    using
      .cases(['Level 1', 'Level 1 ', ' Level 1', ' Level 1 '])
      .it('should close the ng-select if trim of the node name set by user is found in items list', (nodeName) => {
        fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
        component = fixture.componentInstance;

        component.items = wbsMockData;
        fixture.detectChanges();

        const wbsNgSelect: NgSelectComponent = component.wbsNgSelect;
        const closeSpy = spyOn(wbsNgSelect, 'close').and.callThrough();

        const createdWbsNode: WbsNode = component.onCreateNewWbs(nodeName);

        expect(closeSpy).toHaveBeenCalled();
      });

    using
      .cases(['Level 1', 'Level 1 ', ' Level 1', ' Level 1 '])
      .it('should return undefined if trim of the node name set by user is found in items list', (nodeName) => {
        fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
        component = fixture.componentInstance;

        component.items = wbsMockData;
        fixture.detectChanges();

        const createdWbsNode: WbsNode = component.onCreateNewWbs(nodeName);

        expect(createdWbsNode).toEqual(undefined);
      });
  });

  describe('ngOnChanges', () => {
    it('wbs items should be sorted', () => {
      fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
      component = fixture.componentInstance;
      component.items = wbsMockData;
      fixture.detectChanges();

      component.ngOnChanges();

      expect(component.items).toEqual(sortedItems);
    });

    it('should sort the items list alphabetically when a new wbs node is created', () => {
      fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
      component = fixture.componentInstance;
      component.items = wbsMockData;
      fixture.detectChanges();

      const newWbsNode: WbsNode = <any>{
        nodeName: 'Area 5',
        treeId: '',
        treeName: '',
      };
      const expectedWbsNodes = [newWbsNode, ...wbsMockData];
      component.onNodeChange(newWbsNode);

      expect(component.items).toEqual(expectedWbsNodes);
    });

    it('should sort the items list alphabetically when an existing wbs node is selected', () => {
      fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
      component = fixture.componentInstance;

      component.items = wbsMockData;

      fixture.detectChanges();

      const existingWbsNode: WbsNode = wbsMockData[0];

      component.onNodeChange(existingWbsNode);

      expect(component.items).toEqual(sortedItems);
    });

    it('should not sort the items list alphabetically when a clear change is detected', () => {
      fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
      component = fixture.componentInstance;
      component.items = wbsMockData;
      fixture.detectChanges();

      component.onNodeChange(null);

      expect(component.items).toEqual(sortedItems);
    });

    it('should emit the node if isEditMode is true', () => {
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

    it('should not emit the node if isEditMode is false', () => {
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
  });

  it('should emit onManageWbsOptionClicked on onManageWbsClicked()', () => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    spyOn(component.onManageWbsOptionClicked, 'emit');

    component.onManageWbsClicked();

    expect(component.onManageWbsOptionClicked.emit).toHaveBeenCalled();
  });

  it('The header text from "work breakdown section" should be "Work Breakdown"', () => {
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
  });

  it('The placeholder value from "work breakdown form" should be "Filter or add new tag"', () => {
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
  });
});
