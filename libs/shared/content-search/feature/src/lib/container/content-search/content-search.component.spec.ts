import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentSearchComponent } from './content-search.component';
import { MockComponent } from 'ng-mocks';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { By } from '@angular/platform-browser';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import { ContentSearchService } from '../../services/content-search.service';

describe('ContentSearchComponent', () => {
  let component: ContentSearchComponent;
  let fixture: ComponentFixture<ContentSearchComponent>;

  beforeEach(async(() => {
    const contentSearchServiceStub = {
      get options() { return { x: 1 } }
    };
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule
      ],
      declarations: [ 
        ContentSearchComponent, 
        MockComponent(SearchPanelComponent),
        MockComponent(ResultsPanelComponent),
        MockComponent(ActionPanelComponent)
      ],
      providers: [{ provide: ContentSearchService, useFactory: () => contentSearchServiceStub }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the search panel', () => {
    const searchPanelComponent = fixture.debugElement.query(By.directive(SearchPanelComponent)).injector.get(SearchPanelComponent);
    
    expect(searchPanelComponent).not.toBe(null);
  });

  it('should display the search results panel', () => {
    const resultsPanelComponent = fixture.debugElement.query(By.directive(ResultsPanelComponent)).injector.get(ResultsPanelComponent);
    
    expect(resultsPanelComponent).not.toBe(null);
  });

  it('should display the actions panel', () => {
    const actionPanelComponent = fixture.debugElement.query(By.directive(ActionPanelComponent)).injector.get(ActionPanelComponent);
    
    expect(actionPanelComponent).not.toBe(null);
  });

  it('should provide the actions panel options', () => {
    const contentSearchService = TestBed.get(ContentSearchService) as ContentSearchService;
    spyOnProperty(contentSearchService, 'options', 'get').and.returnValue(<any>{ actionPanel: { option: 'option-1'} });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    const actionPanelComponent = testFixture.debugElement.query(By.directive(ActionPanelComponent)).injector.get(ActionPanelComponent);
    expect(actionPanelComponent.options).toEqual(<any>{option: 'option-1'});
  });

  it('should emit the search results item that was selected', () => {
    const contentSearchService = TestBed.get(ContentSearchService) as ContentSearchService;
    spyOnProperty(contentSearchService, 'options', 'get').and.returnValue(<any>{ actionPanel: { option: 'option-1'} });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    let addedItem;
    component.searchItemAdded.subscribe(x => addedItem = x)
    const actionPanelComponent = testFixture.debugElement.query(By.directive(ActionPanelComponent)).injector.get(ActionPanelComponent);

    // Act
    actionPanelComponent.actionClicked.emit({ actionName: 'addSearchItem', data: { id: '1' }});

    // Assert
    expect(addedItem).toEqual({ id: '1'});
  });

});
