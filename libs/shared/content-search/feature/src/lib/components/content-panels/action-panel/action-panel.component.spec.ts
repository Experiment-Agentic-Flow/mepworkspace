import { async, TestBed } from '@angular/core/testing';
import { ActionPanelComponent } from './action-panel.component';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { By } from '@angular/platform-browser';
import { of, EMPTY } from 'rxjs';


describe('ActionPanelComponent', () => {

  beforeEach(async(() => {
    const contentSearchFacadeStub = {
      selectedSearchResults$: EMPTY
    };
    const actionPanelConfigStub = {
      actionItems: {
        addSelectedItem: { text: '' }
      }
    };
    TestBed.configureTestingModule({
      declarations: [ActionPanelComponent],
      providers: [
        { provide: ContentSearchFacade, useValue: contentSearchFacadeStub },
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ActionPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Add Selected Item', () => {
    it('should display the action when a single search results item is selected', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#addSearchItem'));

      expect(addSelectedButton).not.toBeNull();
    });

    it('should hide the action when no search result is selected', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = EMPTY;
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#addSearchItem'));

      expect(addSelectedButton).toBeNull();
    });

    it('should hide the action when more than one search result is selected', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}, {}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#addSearchItem'));

      expect(addSelectedButton).toBeNull();
    });

    it('should display default action text', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        actions: { addSearchItem: { text: undefined } }
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#addSearchItem'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toBeDefined();
    });

    it('should display customized action text', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);

      
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        actions: { addSearchItem: { text: 'custom-action-text' } }
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#addSearchItem'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toEqual('custom-action-text');
    });

    it('should emit the currently selected search result', () => {
      expect(1).toEqual(2);
    });
  });
});
