import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagSelectComponent } from './wbs-tag-select.component';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';

describe('WbsTagSelectComponent', () => {
  let component: WbsTagSelectComponent;
  let fixture: ComponentFixture<WbsTagSelectComponent>;
  let wbsFacade: WbsFacade;

  beforeEach(() => {
    wbsFacade = MockService(WbsFacade);
    wbsFacade.wbsNodes$ = of([]);

    TestBed.configureTestingModule({
      imports: [WbsTagSelectComponent],
      providers: [{ provide: WbsFacade, useValue: wbsFacade }],
    }).compileComponents();
    wbsFacade = TestBed.inject(WbsFacade);
  });

  function initComponent() {
    fixture = TestBed.createComponent(WbsTagSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should get the wbs nodes of the provided work breakdown tree', () => {
      const wbsNodes = [{ treeId: '1' } as WbsNode, { treeId: '2' } as WbsNode, { treeId: '1' } as WbsNode];
      const expectedWbsNodes = [{ treeId: '1' } as WbsNode, { treeId: '1' } as WbsNode];
      wbsFacade.wbsNodes$ = of(wbsNodes);

      fixture = TestBed.createComponent(WbsTagSelectComponent);
      component = fixture.componentInstance;
      component.workBreakdownTree = { id: '1' } as WorkBreakdownTree;
      fixture.detectChanges();

      expect(component.wbsNodesByTreeId).toEqual(expectedWbsNodes);
    });
  });
});
