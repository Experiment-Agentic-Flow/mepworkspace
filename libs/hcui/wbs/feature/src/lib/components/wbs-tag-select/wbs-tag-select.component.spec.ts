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
      fixture.detectChanges();

      component.onTagChange(wbsNode);

      expect(component.selectedWbsTag).toEqual(wbsNode);
    });
  });
});
