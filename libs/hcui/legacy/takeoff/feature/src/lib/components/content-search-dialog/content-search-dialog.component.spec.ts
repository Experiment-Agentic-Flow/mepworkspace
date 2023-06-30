import { TestBed } from '@angular/core/testing';
import {
  DevextremeTestDoublesModule,
  DxPopupTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { ContentSearchDialogComponent } from './content-search-dialog.component';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoPipe } from '@ngneat/transloco';
import {
  ContentSearchComponent,
  ContentSearchOptions,
  ContentSearchService,
} from '@hcworkspace/shared/content/unified-search/feature';
import { MockComponent, MockPipe } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EMPTY, of, Subject } from 'rxjs';
import { CreateCustomItemService, StateService } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

describe('ContentSearchDialogComponent', () => {
  beforeEach(async () => {
    const estimateFacadeStub = {
      selectedEstimate$: of(),
    };

    const providerFactoryStub = {
      getContentProvider() {
        return EMPTY;
      },
    };

    const stateServiceStub = {
      contentProviders$: EMPTY,
    };

    const createCustomItemServiceStub = {
      createCustomItemFromCatalog() {},
    };
    const translocoServceStub = {
      translateObject() {},
      config: {
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };
    const contentSearchServiceStub = {
      addSearchProvider() {},
      options: {
        actions: {
          addSearchItem: {},
          createNewItem: {},
        },
      },
      events: {
        get searchItemsAdded$() {
          return EMPTY;
        },
        get createNewItem$() {
          return EMPTY;
        },
      },
    };
    const translocoPipeStub = <any>{ transform() {} };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [
        ContentSearchDialogComponent,
        MockComponent(ContentSearchComponent),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform()),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CreateCustomItemService, useFactory: () => createCustomItemServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should show content search when specified to be visible', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    // Act
    component.visible = true;
    fixture.detectChanges();

    // Assert
    const contentSearch = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);
    expect(contentSearch).toBeTruthy();
  });

  it('should hide display content search when specified not to be visible', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;

    // Act
    component.visible = false;
    fixture.detectChanges();

    // Assert
    const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
    expect(contentSearch).toBeNull();
  });

  it('should customize content search add selected button text for takeoff', () => {
    const translocoService = TestBed.inject(TranslocoService) as TranslocoService;
    translocoService.translateObject = () => <any>'add-takeoff-button';

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    component.searchOptions = new ContentSearchOptions();
    fixture.detectChanges();

    // Act
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    // Assert
    expect(component.searchOptions.actions.addSearchItem.text).toEqual('add-takeoff-button');
  });

  it('should configure content search to display the "Create New Item" button', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    component.searchOptions = new ContentSearchOptions();
    fixture.detectChanges();

    // Act
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    // Assert
    expect(component.searchOptions.actions.createNewItem.isVisible).toBeTruthy();
  });

  it('should configure content search with a provider', () => {
    const providerFactory = TestBed.inject(StateService) as StateService;
    providerFactory.contentProviders$ = of(<any>[{ contentSearchConfig: { providerName: 'search-provider-name' } }]);

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    const contentSearch = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    // Assert
    expect(contentSearch.options.providers).toEqual(<any>[{ providerName: 'search-provider-name' }]);
  });

  it('should close the dialog when an item is added', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    let contentSearch = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    const addItemSubject = new Subject();
    const scopedSearchOptions = new ContentSearchOptions();
    scopedSearchOptions.api = <any>{
      events: { createNewItem$: EMPTY, searchItemsAdded$: addItemSubject.asObservable() },
    };
    contentSearch.searchReady.emit(scopedSearchOptions);

    // Act
    addItemSubject.next({ providerKey: '', data: [{}] });
    fixture.detectChanges();

    // Assert
    expect(fixture.debugElement.query(By.directive(ContentSearchComponent))).toBeNull();
  });

  it('should request to create a custom item for the item that was selected in content search', () => {
    const createCustomItemService = TestBed.inject(CreateCustomItemService);
    createCustomItemService.createCustomItemFromCatalog = jasmine.createSpy('createCustomItemFromCatalog');

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    let contentSearch = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    const addItemSubject = new Subject();
    const scopedSearchOptions = new ContentSearchOptions();
    scopedSearchOptions.api = <any>{
      events: { createNewItem$: EMPTY, searchItemsAdded$: addItemSubject.asObservable() },
    };
    contentSearch.searchReady.emit(scopedSearchOptions);

    // Act
    addItemSubject.next({ providerKey: 'building-data', data: [{ id: '1' }] });
    fixture.detectChanges();

    // Assert
    expect(createCustomItemService.createCustomItemFromCatalog).toHaveBeenCalledWith('1', 'building-data');
  });

  it('should close the dialog when a new item is selected to be created.', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    let contentSearch = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    const createNewItemSubject = new Subject();
    const scopedSearchOptions = new ContentSearchOptions();
    scopedSearchOptions.api = <any>{
      events: { createNewItem$: createNewItemSubject.asObservable(), searchItemsAdded$: EMPTY },
    };
    contentSearch.searchReady.emit(scopedSearchOptions);

    // Act
    createNewItemSubject.next();
    fixture.detectChanges();

    // Assert
    expect(fixture.debugElement.query(By.directive(ContentSearchComponent))).toBeNull();
  });

  it('should close the dialog when the user decides to cancel', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const cancelButton = fixture.debugElement.query(By.css('#btnCancel')).nativeElement;
    cancelButton.click();
    fixture.detectChanges();

    // Assert
    const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
    expect(contentSearch).toBeNull();
  });

  it('should update the visible binding when the dialog closes', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const cancelButton = fixture.debugElement.query(By.css('#btnCancel')).nativeElement;
    cancelButton.click();
    fixture.detectChanges();

    // Assert
    expect(component.visible).toBeFalsy();
  });

  it('should report that the create new button was clicked', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    component.searchOptions = new ContentSearchOptions();
    fixture.detectChanges();

    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    const contentSearch = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    const createNewItemSubject = new Subject();
    const scopedSearchOptions = new ContentSearchOptions();
    scopedSearchOptions.api = <any>{
      events: { createNewItem$: createNewItemSubject.asObservable(), searchItemsAdded$: EMPTY },
    };
    contentSearch.searchReady.emit(scopedSearchOptions);

    component.createNewItemClick.emit = jasmine.createSpy('emit');

    // Act
    createNewItemSubject.next();
    fixture.detectChanges();

    // Assert
    expect(component.createNewItemClick.emit).toHaveBeenCalled();
  });

  it('should not be resizeable', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);

    // Assert
    expect(popup.resizeEnabled).toBeFalsy();
  });

  it('should have a title', () => {
    const translocoPipe = TestBed.inject(TranslocoPipe) as TranslocoPipe;
    translocoPipe.transform = () => 'search-title';

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const title = fixture.debugElement.query(By.css('#contentSearchTitle')).nativeElement.innerText;

    // Assert
    expect(title).toEqual('search-title');
  });
});
