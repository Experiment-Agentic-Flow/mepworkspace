import { waitForAsync, TestBed } from '@angular/core/testing';
import { ActionPanelComponent } from './action-panel.component';
import { SearchProviderFacade, SearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { By } from '@angular/platform-browser';
import { of, EMPTY } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { StateService } from '../../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { ContentSearchEventKeys } from '../../../models/events/content-search-event-keys';

describe('ActionPanelComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const searchFacadeStub = MockService(SearchFacade, {
        selectedSearchResults$: EMPTY,
      });
      const searchProviderFacadeStub = MockService(SearchProviderFacade, {
        selectedSearchProvider$: EMPTY,
      });
      const stateServiceStub = MockService(StateService, {
        selectedLineItem$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [ActionPanelComponent],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: SearchFacade, useValue: searchFacadeStub },
          { provide: SearchProviderFacade, useValue: searchProviderFacadeStub },
          { provide: StateService, useValue: stateServiceStub },
        ],
      }).compileComponents();
    })
  );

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

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).not.toBeNull();
    });

    it('should display the action when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: { text: undefined, isVisible: true , isTooltipVisible:false, tooltipEnabledText:'',  tooltipDisabledText:''},
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).toBeTruthy();
    });

    it('should NOT display the action when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: { text: undefined, isVisible: false, isTooltipVisible:false, tooltipEnabledText:'',  tooltipDisabledText:'' },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).toBeFalsy();
    });

    it('should disable the action when no search result is selected', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = EMPTY;
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).not.toBeNull();
      expect(addSelectedButton.properties.disabled).toBeTruthy();
    });

    it('should disable the action when more than one search result is selected', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}, {}]);
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton).not.toBeNull();
      expect(addSelectedButton.properties.disabled).toBeTruthy();
    });

    it('should display default action text', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: { text: undefined, isVisible: true, isTooltipVisible:false, tooltipEnabledText:'',  tooltipDisabledText:'' },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toBeTruthy();
    });

    it('should display customized action text', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: { text: 'custom-action-text', isVisible: true, isTooltipVisible:false, tooltipEnabledText:'',  tooltipDisabledText:'' },
        createNewItem: { isVisible: false },
      };
      fixture.detectChanges();

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item'));

      expect(addSelectedButton.nativeElement.textContent.trim()).toEqual('custom-action-text');
    });

    it('should emit the actionClicked event with the actionKey and action args when clicked', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.selectedSearchResults$ = of(<any>[{}]);

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ key: 'provider-key' });

      const selectedLineItem: EstimateLineItem = <any>{
        discountMultiplier: 1,
        estimateId: 'estimateId',
        id: 'id',
        itemDescription: 'description',
      };
      const stateService = TestBed.inject(StateService);
      stateService.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(ActionPanelComponent);

      fixture.detectChanges();
      const subject = fixture.componentInstance;

      const addSelectedButton = fixture.debugElement.query(By.css('#add-search-item')).nativeElement;

      let action;
      subject.actionClicked.subscribe((actionInfo) => (action = actionInfo));

      addSelectedButton.click();

      expect(action).toEqual({ actionKey: 'addSearchItem', args: { providerKey: 'provider-key', data: {} } });
    });
  });

  describe('Create new item', () => {
    it('should display the action when configured to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: { text: undefined, isVisible: true , isTooltipVisible:false, tooltipEnabledText:'',  tooltipDisabledText:''},
        createNewItem: { isVisible: true },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#create-new-item'));

      expect(createNewItemButton).toBeTruthy();
    });

    it('should NOT display the action when configured not to be shown', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      fixture.componentInstance.options = {
        addSearchItem: { text: undefined, isVisible: true, isTooltipVisible:false, tooltipEnabledText:'',  tooltipDisabledText:'' },
        createNewItem: { isVisible: false },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#create-new-item'));

      expect(createNewItemButton).toBeFalsy();
    });

    it('should emit the action was clicked', () => {
      const fixture = TestBed.createComponent(ActionPanelComponent);
      const subject = fixture.componentInstance;
      fixture.componentInstance.options = {
        addSearchItem: { text: undefined, isVisible: true, isTooltipVisible:false, tooltipEnabledText:'',  tooltipDisabledText:'' },
        createNewItem: { isVisible: true },
      };

      fixture.detectChanges();

      const createNewItemButton = fixture.debugElement.query(By.css('#create-new-item')).nativeElement;

      let action;
      subject.actionClicked.subscribe((actionInfo) => (action = actionInfo));

      createNewItemButton.click();

      expect(action).toEqual({ actionKey: 'createNewItem' });
    });
  });

  it('should emit that the addSearchItem action was clicked when the slider is open and another line item is selected', () => {
    const selectedResults = <any>[{ id: 'id' }];
    const selectedProvider = <any>{ key: 'key' };
    const selectedLineItem: EstimateLineItem = <any>{
      discountMultiplier: 1,
      estimateId: 'estimateId',
      id: 'id',
      itemDescription: 'description',
    };

    const searchFacade = TestBed.inject(SearchFacade);
    searchFacade.selectedSearchResults$ = of(selectedResults);
    const searchProviderFacade = TestBed.inject(SearchProviderFacade);
    searchProviderFacade.selectedSearchProvider$ = of(selectedProvider);
    const stateService = TestBed.inject(StateService);
    stateService.selectedLineItem$ = of(selectedLineItem);

    const fixture = TestBed.createComponent(ActionPanelComponent);
    const subject = fixture.componentInstance;
    const actionClickedSpy = spyOn(subject.actionClicked, 'emit');

    fixture.detectChanges();

    expect(subject.selectedResults).toEqual(selectedResults);
    expect(subject.selectedProvider).toEqual(selectedProvider);

    expect(actionClickedSpy).toHaveBeenCalledTimes(1);
    expect(actionClickedSpy).toHaveBeenCalledWith({
      actionKey: ContentSearchEventKeys.actions.addSearchItem,
      args: { providerKey: selectedProvider.key, data: selectedResults[0] },
    });
  });

  it('should NOT emit that the addSearchItem action was clicked when a line item it is not selected', () => {
    const selectedResults = <any>[{ id: 'id' }];
    const selectedProvider = <any>{ key: 'key' };

    const searchFacade = TestBed.inject(SearchFacade);
    searchFacade.selectedSearchResults$ = of(selectedResults);
    const searchProviderFacade = TestBed.inject(SearchProviderFacade);
    searchProviderFacade.selectedSearchProvider$ = of(selectedProvider);
    const stateService = TestBed.inject(StateService);
    stateService.selectedLineItem$ = of(null);

    const fixture = TestBed.createComponent(ActionPanelComponent);
    const subject = fixture.componentInstance;
    const actionClickedSpy = spyOn(subject.actionClicked, 'emit');

    fixture.detectChanges();

    expect(subject.selectedResults).toEqual(selectedResults);
    expect(subject.selectedProvider).toEqual(selectedProvider);

    expect(actionClickedSpy).not.toHaveBeenCalled();
  });
});
