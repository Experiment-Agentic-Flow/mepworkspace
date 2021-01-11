import { async, TestBed, ComponentFixture } from '@angular/core/testing';
import { ActionPanelComponent } from './action-panel.component';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { By } from '@angular/platform-browser';
import { of, EMPTY } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TEMPORARY_NAME } from '@angular/compiler/src/render3/view/util';


describe('ActionPanelComponent', () => {
  beforeEach(async(() => {
    const contentSearchFacadeStub = {
      selectedSearchResults$: EMPTY
    };
    const contentProviderFacadeStub = {
      selectedContentProvider$: EMPTY
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ActionPanelComponent],
      providers: [
        { provide: ContentSearchFacade, useValue: contentSearchFacadeStub },
        { provide: ContentProviderFacade, useValue: contentProviderFacadeStub }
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
      const contentSearchFacade = TestBed.inject(ContentSearchFacade);
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).not.toBeNull();
    });

    it('should hide the action when no search result is selected', () => {
      const contentSearchFacade = TestBed.inject(ContentSearchFacade);
      contentSearchFacade.selectedSearchResults$ = EMPTY;
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).toBeNull();
    });

    it('should hide the action when more than one search result is selected', () => {
      const contentSearchFacade = TestBed.inject(ContentSearchFacade);
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}, {}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).toBeNull();
    });

    it('should display default action text', () => {
      const contentSearchFacade = TestBed.inject(ContentSearchFacade);
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.actionOptions = {
        addSearchItem: { text: undefined },
        createNewItem: { isVisible: false }
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toBeTruthy();
    });

    it('should display customized action text', () => {
      const contentSearchFacade = TestBed.inject(ContentSearchFacade);
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.actionOptions = {
        addSearchItem: { text: 'custom-action-text' },
        createNewItem: { isVisible: false }
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toEqual('custom-action-text');
    });

    it('should emit the actionClicked event with the actionKey and action args when clicked', () => {
      const contentSearchFacade = TestBed.inject(ContentSearchFacade);
      contentSearchFacade.selectedSearchResults$ = of(<any>[{}]);

      const contentProviderFacade = TestBed.inject(ContentProviderFacade);
      contentProviderFacade.selectedContentProvider$ = of(<any>{ key: 'provider-key'});

      const fixture = TestBed.createComponent(ActionPanelComponent);

      fixture.detectChanges();
      const subject = fixture.componentInstance;

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item')).nativeElement;

      let action;
      subject.actionClicked.subscribe(actionInfo => action = actionInfo);

      addSelectedButton.click();

      expect(action).toEqual({ actionKey: 'addSearchItem', args: { providerKey: 'provider-key', data: {} } });
    });
  });

  describe('Create new item', () => {
    it('should display the action when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.actionOptions = {
        addSearchItem: { text: undefined },
        createNewItem: { isVisible: true }
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#create-new-item'));

      expect(createNewItemButton).toBeTruthy();
    });

    it('should NOT display the action when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.actionOptions = {
        addSearchItem: { text: undefined },
        createNewItem: { isVisible: false }
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#create-new-item'));

      expect(createNewItemButton).toBeFalsy();
    });

    it('should emit the action was clicked', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.actionOptions = {
        addSearchItem: { text: undefined },
        createNewItem: { isVisible: true }
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#create-new-item')).nativeElement;

      let action;
      subject.actionClicked.subscribe(actionInfo => action = actionInfo);

      createNewItemButton.click();

      expect(action).toEqual({ actionKey: 'createNewItem' });
    });
  });
});
