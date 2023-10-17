import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListContainerComponent } from './content-list-container.component';
import { MockComponent, MockDirective } from 'ng-mocks';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { ContentListTreeComponent } from '../components/content-list-tree/content-list-tree.component';
import { ContentListGridComponent } from '../components/content-list-grid/content-list-grid.component';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AddListItemContainerComponent } from './add-list-item-container.component';

describe('ContentListContainerComponent', () => {
  let component: ContentListContainerComponent;
  let fixture: ComponentFixture<ContentListContainerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [],
      declarations: [
        ContentListContainerComponent,
        MockComponent(AddListItemContainerComponent),
        MockComponent(SplitComponent),
        MockComponent(ContentListTreeComponent),
        MockComponent(ContentListGridComponent),
        MockDirective(SplitAreaDirective),
      ],
      providers: [],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ContentListContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set contentSearchOptions providers base on received contentSearchProviderConfigs', () => {
    fixture = TestBed.createComponent(ContentListContainerComponent);
    component = fixture.componentInstance;

    const contentProviders = [{providerName: "providerName"} as ContentSearchProviderConfig ] ;
    component.contentSearchProviderConfigs = contentProviders;
    fixture.detectChanges();

    expect(component.contentSearchOptions.providers).toEqual(contentProviders);
  }); 

  it('should have openAddListItem set to false as default value', () => {
    initComponent();
    expect(component.openAddListItem).toBeFalse();
  });

  describe('onOpenAddListItem', () => {
    it('should set openAddListItem to true', () => {
      initComponent();
      component.onOpenAddListItem();
      expect(component.openAddListItem).toBeTrue();
    });
  });

  describe('onCloseAddListItem', () => {
    it('should set openAddListItem to false', () => {
      initComponent();
      component.onCloseAddListItem();
      expect(component.openAddListItem).toBeFalse();
    });
  });
});
