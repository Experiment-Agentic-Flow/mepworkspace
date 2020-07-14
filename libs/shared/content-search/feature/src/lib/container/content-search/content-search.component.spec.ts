import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentSearchComponent } from './content-search.component';
import { MockComponent } from 'ng-mocks';
import { SearchPanelComponent } from '../../components/content-panels/search-panel/search-panel.component';
import { By } from '@angular/platform-browser';
import { ActionPanelComponent } from '../../components/content-panels/action-panel/action-panel.component';
import { ResultsPanelComponent } from '../../components/content-panels/results-panel/results-panel.component';
import { ContentSearchService } from '../../services/content-search.service';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';

describe('ContentSearchComponent', () => {
  let component: ContentSearchComponent;
  let fixture: ComponentFixture<ContentSearchComponent>;

  beforeEach(async(() => {
    const contentSearchFacadeStub = <any>{
      cancelSearch() {}
    };
  
    const contentSearchServiceStub = {
      get options() { return ({ }) }
    }

    const eventPublisherServiceStub = {
      publishEvent() { },
      completeEventStreams() {}
    }

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [
        ContentSearchComponent,
        MockComponent(SearchPanelComponent),
        MockComponent(ResultsPanelComponent),
        MockComponent(ActionPanelComponent)
      ],
      providers: [
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }, 
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: EventPublisherService, useFactory: () => eventPublisherServiceStub }
      ]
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

  it('should provide the actions panel with the action items options', () => {
    const contentSearchService = TestBed.get(ContentSearchService) as ContentSearchService;
    spyOnProperty(contentSearchService, 'options', 'get').and.returnValue(<any>{ actions: { option: 'option-1'} });

    const testFixture = TestBed.createComponent(ContentSearchComponent);
    component = testFixture.componentInstance;
    testFixture.detectChanges();

    const actionPanelComponent = testFixture.debugElement.query(By.directive(ActionPanelComponent)).injector.get(ActionPanelComponent);
    expect(actionPanelComponent.actionOptions).toEqual(<any>{option: 'option-1'});
  });

  it('should cancel any running searches when the component is destroyed', () => {

    fixture = TestBed.createComponent(ContentSearchComponent);
    const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
    contentSearchFacade.cancelSearch = jasmine.createSpy('cancelSearch');
    fixture.detectChanges();
    fixture.destroy();

    expect(contentSearchFacade.cancelSearch).toHaveBeenCalled();
  });

  describe('Event Publishing', () => {
    it('should publish an event to report the selected search result item to be added', () => {
      const contentSearchService = TestBed.get(ContentSearchService) as ContentSearchService;
      spyOnProperty(contentSearchService, 'options', 'get').and.returnValue(<any>{ option: 'option-1'});
  
      const eventService = TestBed.get(EventPublisherService) as EventPublisherService;
      eventService.publishEvent = jasmine.createSpy('publishEvent');
      const testFixture = TestBed.createComponent(ContentSearchComponent);
      component = testFixture.componentInstance;
      testFixture.detectChanges();
  
      const actionPanelComponent = testFixture.debugElement.query(By.directive(ActionPanelComponent)).injector.get(ActionPanelComponent);
  
      // Act
      actionPanelComponent.actionClicked.emit({ actionKey: 'addSearchItem', data: { id: '1' }});
  
      // Assert
      expect(eventService.publishEvent).toHaveBeenCalledWith('addSearchItem', { id: '1' });
    });

    it('should ensure all events are completed when the component is destroyed', () => {
      const eventService = TestBed.get(EventPublisherService) as EventPublisherService;
      eventService.completeEventStreams = jasmine.createSpy('completeEventStreams');
      fixture = TestBed.createComponent(ContentSearchComponent);
      fixture.destroy();
  
      expect(eventService.completeEventStreams).toHaveBeenCalled();
    })
  });
});
