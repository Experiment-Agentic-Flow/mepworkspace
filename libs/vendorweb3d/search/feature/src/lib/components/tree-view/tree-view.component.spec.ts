import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTreeViewComponent } from 'devextreme-angular';
import { TreeViewComponent } from './tree-view.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '../../services/search.service';
import { of } from 'rxjs';
import { ItemExpandedEvent, ItemCollapsedEvent, ItemClickEvent } from 'devextreme/ui/tree_view';

class Vendorweb3dSearchFacadeStub {
  treeData$ = of([]);
  selectSchedule = jest.fn();
}

class SearchServiceStub {
  getChildren = jest.fn().mockReturnValue([]);
}

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let searchFacade: Vendorweb3dSearchFacadeStub;
  let searchService: SearchServiceStub;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TreeViewComponent, DxTreeViewComponent],
      providers: [
        { provide: Vendorweb3dSearchFacade, useClass: Vendorweb3dSearchFacadeStub },
        { provide: SearchService, useClass: SearchServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade) as unknown as Vendorweb3dSearchFacadeStub;
    searchService = TestBed.inject(SearchService) as unknown as SearchServiceStub;

  });

  it('should call searchService.getChildren in createChildren', async () => {
    const mockParentNode = { itemData: { id: '0' } };
    searchFacade.treeData$ = of([{ folders: [] }]);
    const result = await component.createChildren(mockParentNode);
    expect(searchService.getChildren).toHaveBeenCalledWith([{ folders: [] }], mockParentNode);
    expect(result).toEqual([]);
  });

  it('should add bold class on item expanded', () => {
    const event: Partial<ItemExpandedEvent> = {
      itemElement: document.createElement('div'),
    };
    component.onItemExpanded(event as ItemExpandedEvent);
    expect(event.itemElement.classList.contains('bold')).toBe(true);
  });

  it('should remove bold class on item collapsed', () => {
    const event: Partial<ItemCollapsedEvent> = {
      itemElement: document.createElement('div'),
    };
    event.itemElement.classList.add('bold');
    component.onItemCollapsed(event as ItemCollapsedEvent);
    expect(event.itemElement.classList.contains('bold')).toBe(false);
  });

  it('should call selectSchedule on item click if schedules exist', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedules: [{ id: 'schedule1' }], parentId: 'parent1' },
    };
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).toHaveBeenCalledWith('parent1', 'schedule1');
  });

  it('should not call selectSchedule on item click if no schedules exist', () => {
    const event: Partial<ItemClickEvent> = {
      itemData: { schedules: null, parentId: 'parent1' },
    };
    component.onItemClick(event as ItemClickEvent);
    expect(searchFacade.selectSchedule).not.toHaveBeenCalled();
  });
});
