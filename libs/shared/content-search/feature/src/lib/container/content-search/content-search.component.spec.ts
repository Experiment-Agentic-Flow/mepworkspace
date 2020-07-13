import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentSearchComponent } from './content-search.component';
import { MockComponent } from 'ng-mocks';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { By } from '@angular/platform-browser';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';

describe('ContentSearchComponent', () => {
  let component: ContentSearchComponent;
  let fixture: ComponentFixture<ContentSearchComponent>;

  const contentSearchFacadeStub = <any>{
    cancelSearch() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [
        ContentSearchComponent,
        MockComponent(SearchPanelComponent),
        MockComponent(ResultsPanelComponent),
        MockComponent(ActionPanelComponent)
      ],
      providers: [{ provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the content search panel', () => {
    const searchPanelComponent = fixture.debugElement
      .query(By.directive(SearchPanelComponent))
      .injector.get(SearchPanelComponent);
    expect(searchPanelComponent).not.toBe(null);
  });

  it('should display the content search results panel', () => {
    const resultsPanelComponent = fixture.debugElement
      .query(By.directive(ResultsPanelComponent))
      .injector.get(ResultsPanelComponent);
    expect(resultsPanelComponent).not.toBe(null);
  });

  it('should display the content search action panel', () => {
    const actionPanelComponent = fixture.debugElement
      .query(By.directive(ActionPanelComponent))
      .injector.get(ActionPanelComponent);
    expect(actionPanelComponent).not.toBe(null);
  });

  it('should display the content search actions panel', () => {
    const actionPanelComponent = fixture.debugElement
      .query(By.directive(ActionPanelComponent))
      .injector.get(ActionPanelComponent);
    expect(actionPanelComponent).not.toBe(null);
  });

  it('should cancel search when component destroyed', () => {
    fixture = TestBed.createComponent(ContentSearchComponent);
    const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.cancelSearch = jasmine.createSpy('cancelSearch');
    fixture.detectChanges();
    fixture.destroy();

    expect(contentSearchFacade.cancelSearch).toHaveBeenCalled();
  }) 
});
