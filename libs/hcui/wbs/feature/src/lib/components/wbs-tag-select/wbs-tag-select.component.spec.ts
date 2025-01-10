import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagSelectComponent } from './wbs-tag-select.component';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';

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
    component.wbsTags = [];
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('onTagChange', () => {
    it('should set the selectedWbsTag with the selected value', () => {
      const wbsNode = { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode;

      fixture = TestBed.createComponent(WbsTagSelectComponent);
      component = fixture.componentInstance;
      component.selectedWbsTag = null;
      component.wbsTags = [];
      fixture.detectChanges();

      component.onTagChange(wbsNode);

      expect(component.selectedWbsTag).toEqual(wbsNode);
    });
  });

  describe('ngOnInit', () => {
    it('should trim nodeName properties in ngOnInit', () => {
      component.wbsTags = [
        { id: '1', nodeName: '  a                   b                   c  ', treeId: '1', forestId: '1' },
        { id: '2', nodeName: '  Tag 2  ', treeId: '2', forestId: '1' },
        { id: '3', nodeName: '  Tag 3  ', treeId: '3', forestId: '1' },
      ];

      component.ngOnInit();

      expect(component.wbsTags).toEqual([
        { id: '1', nodeName: 'a                   b                   c', treeId: '1', forestId: '1' },
        { id: '2', nodeName: 'Tag 2', treeId: '2', forestId: '1' },
        { id: '3', nodeName: 'Tag 3', treeId: '3', forestId: '1' },
      ]);
    });
  });
});
