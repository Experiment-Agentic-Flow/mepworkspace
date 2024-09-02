import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTreeViewComponent } from 'devextreme-angular';
import { TreeViewComponent } from './tree-view.component';

// Mock DxTreeViewComponent
class MockDxTreeViewComponent {
  instance = {
    collapseAll: jest.fn(),
    unselectAll: jest.fn(),
    expandItem: jest.fn(),
    isItemExpanded: jest.fn()
  };
}

describe('TreeViewComponent', () => {
  let component: TreeViewComponent;
  let fixture: ComponentFixture<TreeViewComponent>;
  let mockTreeViewComponent: MockDxTreeViewComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TreeViewComponent ],
      providers: [
        { provide: DxTreeViewComponent, useClass: MockDxTreeViewComponent }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeViewComponent);
    component = fixture.componentInstance;
    mockTreeViewComponent = TestBed.inject(DxTreeViewComponent) as unknown as MockDxTreeViewComponent;
    fixture.detectChanges();
  });

  it('should collapse all nodes after view initialization', () => {
    component.ngAfterViewInit();
    expect(mockTreeViewComponent.instance.collapseAll).toHaveBeenCalled();
  });

  it('should unselect all nodes when `unselectAll` is called', () => {
    component['unselectAll'];
    expect(mockTreeViewComponent.instance.unselectAll).toHaveBeenCalled();
  });

  it('should expand node if it is not expanded when `onItemClick` is called', () => {
    const mockEvent = {
      node: { expanded: false },
      itemData: { id: 1 },
      component: mockTreeViewComponent.instance
    };

    component.onItemClick(mockEvent);

    expect(mockTreeViewComponent.instance.expandItem).toHaveBeenCalledWith(mockEvent.itemData);
  });

  it('should not expand node if it is already expanded when `onItemClick` is called', () => {
    const mockEvent = {
      node: { expanded: true },
      component: mockTreeViewComponent.instance
    };

    component.onItemClick(mockEvent);

    expect(mockTreeViewComponent.instance.expandItem).not.toHaveBeenCalled();
  });
});
