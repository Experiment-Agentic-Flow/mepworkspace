import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AddListItemComponent } from './add-list-item.component';
import { ContentListItemFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { OperationToastService } from '../../services/operation-toast.service';
import {
  ContentSearchComponent,
  ContentSearchProviderConfig,
} from '@hcworkspace/shared/content/unified-search/feature';
import { By } from '@angular/platform-browser';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('AddListItemComponent', () => {
  let component: AddListItemComponent;
  let fixture: ComponentFixture<AddListItemComponent>;
  let authenticateApi: AuthenticateApi;

  beforeEach(waitForAsync(() => {
    const contentListItemFacade = MockService(ContentListItemFacade, {
      itemAddedSuccess$: EMPTY,
      itemAddedFailure$: EMPTY,
      isAddItemSpinnerVisible: signal(undefined),
    });

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal('test-user-id');
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AddListItemComponent, SliderPanelTestDoubleComponent, MockComponent(ContentSearchComponent)],
      providers: [
        { provide: ContentListItemFacade, useFactory: () => contentListItemFacade },
        { provide: OperationToastService, useFactory: () => MockService(OperationToastService) },
        { provide: AuthenticateApi, useValue: authenticateApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  function setupFixture() {
    fixture = TestBed.createComponent(AddListItemComponent);
    component = fixture.componentInstance;
    component.searchConfigs = [];
    return fixture;
  }

  it('should create', () => {
    setupFixture().detectChanges();
    expect(component).toBeTruthy();
  });

  it('should show spinner on the panel when adding item to list', () => {
    const contentListItemFacade = TestBed.inject(ContentListItemFacade);
    contentListItemFacade.isAddItemSpinnerVisible = signal(true);
    setupFixture().detectChanges();

    // Act
    component.isOpen = true;
    fixture.detectChanges();

    // Assert
    const sliderPanel = fixture.debugElement
      .query(By.directive(SliderPanelTestDoubleComponent))
      .injector.get(SliderPanelTestDoubleComponent);
    expect(sliderPanel.showMepBusy).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should set the contentSearchOptions providers to the options searchConfigs', () => {
      setupFixture();
      const searchConfigs = [{ providerKey: 'provider' }] as ContentSearchProviderConfig[];
      component.searchConfigs = searchConfigs;
      component.isOpen = true;

      // Act
      component.ngOnChanges();
      fixture.detectChanges();

      // Assert
      const searchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      expect(searchComponent.options.providers).toEqual(searchConfigs);
      expect(searchComponent.options.search.rememberLastUsedProvider).toBeTruthy();
      expect(searchComponent.options.search.lastUsedProviderLocalStorageKey).toEqual(
        'last-used-provider-add-list-item-test-user-id'
      );
      expect(searchComponent.options.searchResults.pageSize).toEqual(50);
    });
  });

  describe('onSliderPanelClose', () => {
    it('should emit isOpen as false', () => {
      setupFixture().detectChanges();
      jest.spyOn(component.isOpenChange, 'emit');
      // Act
      component.onSliderPanelClose();

      // Assert
      expect(component.isOpenChange.emit).toHaveBeenCalledWith(false);
    });

    it('should set isOpen to false', () => {
      setupFixture().detectChanges();
      component.isOpen = true;
      // Act
      component.onSliderPanelClose();

      // Assert
      expect(component.isOpen).toBeFalsy();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should set isOpen to false when the current target is equal to the target', () => {
      setupFixture().detectChanges();
      component.isOpen = true;
      // Act
      component.onClickOutsideOfSliderPanel(new MouseEvent('click'));

      // Assert
      expect(component.isOpen).toBeFalsy();
    });
    it('should emit isOpen as false when the current target is equal to the target', () => {
      setupFixture();
      jest.spyOn(component.isOpenChange, 'emit');
      // Act
      component.onClickOutsideOfSliderPanel(new MouseEvent('click'));

      // Assert
      expect(component.isOpenChange.emit).toHaveBeenCalledWith(false);
    });

    it('should NOT emit isOpen as false when the current target is not equal to the target', () => {
      setupFixture();
      jest.spyOn(component.isOpenChange, 'emit');
      // Act
      const args = { currentTarget: 1, target: 2 } as any;
      component.onClickOutsideOfSliderPanel(args);

      // Assert
      expect(component.isOpenChange.emit).not.toHaveBeenCalled();
    });
  });

  it('should call the facade with the item that was selected to be added to the list', () => {
    const addItemFacade = TestBed.inject(ContentListItemFacade);
    jest.spyOn(addItemFacade, 'itemSelectedToAdd');

    const itemAddedSubject = new Subject();
    setupFixture().detectChanges();
    const searchOptions = { api: { events: { searchItemsAdded$: itemAddedSubject.asObservable() } } } as any;
    component.onContentSearchReady(searchOptions);

    // Act
    itemAddedSubject.next({ providerKey: 'provider', data: [{ id: 'item-id' }] });

    // Assert
    expect(addItemFacade.itemSelectedToAdd).toHaveBeenCalledWith('provider', 'item-id');
  });

  describe('Status Toasts', () => {
    it('should show a success message when the item was added successfully', () => {
      const itemAddedSuccessSubject = new Subject<any>();

      const contentListItemFacade = TestBed.inject(ContentListItemFacade);
      contentListItemFacade.itemAddedSuccess$ = itemAddedSuccessSubject.asObservable();

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationSuccess');
      setupFixture().detectChanges();

      // Act
      itemAddedSuccessSubject.next({});

      // Assert
      expect(toastService.toastOnOperationSuccess).toHaveBeenCalledWith({
        created: { stream$: contentListItemFacade.itemAddedSuccess$, translationKey: 'addListItem.addItemSuccess' },
      });
    });

    it('should show an error message when the item failed to be added', () => {
      const itemAddedFailedSubject = new Subject<any>();

      const contentListItemFacade = TestBed.inject(ContentListItemFacade);
      contentListItemFacade.itemAddedFailure$ = itemAddedFailedSubject.asObservable();

      const toastService = TestBed.inject(OperationToastService);
      jest.spyOn(toastService, 'toastOnOperationFailure');
      setupFixture().detectChanges();

      // Act
      itemAddedFailedSubject.next({});

      // Assert
      expect(toastService.toastOnOperationFailure).toHaveBeenCalledWith({
        created: { stream$: contentListItemFacade.itemAddedFailure$, translationKey: 'addListItem.addItemFailure' },
      });
    });
  });
});
