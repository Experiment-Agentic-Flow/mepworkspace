import { async, TestBed } from '@angular/core/testing';
import { ActionPanelComponent } from './action-panel.component';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { By } from '@angular/platform-browser';
import { of, EMPTY } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';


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
      imports: [TranslocoTestingModule],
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

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).not.toBeNull();
    });

    it('should hide the action when no search result is selected', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = EMPTY;
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).toBeNull();
    });

    it('should hide the action when more than one search result is selected', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}, {}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).toBeNull();
    });

    it('should display default action text', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.actionOptions = {
         addSearchItem: { text: undefined } 
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toBeTruthy();
    });

    it('should display customized action text', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);
      
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.actionOptions = {
        addSearchItem: { text: 'custom-action-text' }
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toEqual('custom-action-text');
    });

    it('should emit the action with the currently selected search result', () => {
      const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);

      fixture.detectChanges();
      const subject = fixture.componentInstance;

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item')).nativeElement;
      
      let action;
      subject.actionClicked.subscribe(actionInfo => action = actionInfo);
      
      addSelectedButton.click();

      expect(action).toEqual({ actionKey: 'addSearchItem', data: {} });
    });
  });

  // describe('Create new item', () => {
  //   it('should emit the action', () => {
  //     const contentSearchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
  //     const fixture = TestBed.createComponent(ActionPanelComponent);

  //     fixture.detectChanges();
  //     const subject = fixture.componentInstance;

  //     const createNewItemButton = fixture.debugElement.query(By.css('#create-new-item')).nativeElement;
      
  //     let action;
  //     subject.actionClicked.subscribe(actionInfo => action = actionInfo);
      
  //     createNewItemButton.click();

  //     expect(action).toEqual({ actionKey: 'createNewItem' });
  //   });
  // });
});
