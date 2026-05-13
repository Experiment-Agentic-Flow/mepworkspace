import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  SearchFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ActionPanelComponent } from './action-panel.component';
import { Component, provideZoneChangeDetection } from '@angular/core';

describe('ActionPanelComponent', () => {
  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    const searchFacadeStub = MockService(SearchFacade, {
      selectedSearchResults$: EMPTY,
      searchResults$: EMPTY,
      searchTerm$: EMPTY,
    });

    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      selectedSearchProvider$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [ActionPanelComponent, MockComponent(DxTooltipComponent), MockDirective(DxTemplateDirective)],
      providers: [
        { provide: SearchFacade, useValue: searchFacadeStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ActionPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Add Selected Item', () => {
    it('should display the action when a single search results item is selected', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).not.toBeNull();
    });

    it('should display the action when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: '',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).toBeTruthy();
    });

    it('should NOT display the action when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: '',
          isVisible: false,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).toBeFalsy();
    });

    it('should disable the action when no search result is selected', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = EMPTY;
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton).not.toBeNull();
      expect(addSelectedButton.properties.disabled).toBeTruthy();
    });

    it('should display default action text', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: '',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toBeTruthy();
    });

    it('should display customized action text', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: 'custom-action-text',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toEqual('custom-action-text');
    });

    it('should emit the addItem event', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: {
          text: '',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#buttonAddItem')).nativeElement;

      jest.spyOn(subject.addItem, 'emit');

      addSelectedButton.click();

      expect(subject.addItem.emit).toHaveBeenCalled();
    });
  });

  describe('Create new item', () => {
    it('should display the action when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: {
          text: '',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: true },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#buttonCreateNewItem'));

      expect(createNewItemButton).toBeTruthy();
    });

    it('should NOT display the action when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: {
          text: '',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#buttonCreateNewItem'));

      expect(createNewItemButton).toBeFalsy();
    });

    it('should emit the createItem event', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: {
          text: '',
          isVisible: true,
          isTooltipVisible: false,
          tooltipEnabledText: '',
          tooltipDisabledText: '',
        },
        createNewItem: { isVisible: true },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#buttonCreateNewItem')).nativeElement;

      jest.spyOn(subject.createItem, 'emit');

      createNewItemButton.click();

      expect(subject.createItem.emit).toHaveBeenCalled();
    });
  });

  describe('Create Selected Filter Categories Count ', () => {
    it('should display the selected filter categories count when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.showSelectedSearchResultsCount = true;

      fixture.detectChanges();

      const createSelecteCategoriesCount = fixture.debugElement.query(By.css('#showSelectedSearchResultsCount'));

      expect(createSelecteCategoriesCount).toBeTruthy();
    });

    it('should not display the selected filter categories count when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);

      fixture.componentInstance.showSelectedSearchResultsCount = false;

      fixture.detectChanges();

      const createSelecteCategoriesCount = fixture.debugElement.query(By.css('#showSelectedSearchResultsCount'));

      expect(createSelecteCategoriesCount).toBeFalsy();
    });
  });
});
