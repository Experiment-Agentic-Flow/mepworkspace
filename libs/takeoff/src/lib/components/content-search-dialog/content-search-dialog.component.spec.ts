import { TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule, DxPopupTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { ContentSearchDialogComponent } from './content-search-dialog.component';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoPipe } from '@ngneat/transloco';
import { ContentSearchComponent, ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockPipe } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EMPTY, of, Subject } from 'rxjs';
import { CreateCustomItemService, StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('ContentSearchDialogComponent', () => {
  beforeEach(async () => {
    const estimateFacadeStub = {
      selectedEstimates$: of()
    };

    const providerFactoryStub = {
      getContentProvider() {
        return EMPTY;
      }
    };

    const topazSearchServiceStub = {
      fetchProductLines() {}
    };

    const stateServiceStub = {
      contentProviders$: EMPTY
    };

    const createCustomItemServiceStub = {
      createCustomItemFromCatalog() {}
    };
    const translocoServceStub = {
      translateObject() {},
      config: {
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };
    const contentSearchServiceStub = {
      addContentProvider() {},
      removeContentProviders() {},
      options: {
        actions: {
          addSearchItem: {},
          createNewItem: {}
        }
      },
      events: {
        get searchItemAdded$() {
          return EMPTY;
        },
        get createNewItem$() {
          return EMPTY;
        }
      }
    };
    const translocoPipeStub = <any>{ transform() {} };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [
        ContentSearchDialogComponent,
        MockComponent(ContentSearchComponent),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform())
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CreateCustomItemService, useFactory: () => createCustomItemServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServceStub },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub }
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Topaz Preloading', () => {
    it('should pre-load topaz data if estimate region and industry match', () => {
      const estFacadeStub = TestBed.inject(EstimatesFacade);
      estFacadeStub.selectedEstimates$ = of(<any>{ region: 'US', industry: 'Electrical' });

      const topazSearchServiceStub = TestBed.inject(TopazSearchService);
      const fetchSpy = spyOn(topazSearchServiceStub, 'fetchProductLines');

      const fixture = TestBed.createComponent(ContentSearchDialogComponent);
      fixture.detectChanges();

      expect(fetchSpy).toHaveBeenCalled();
    });

    it('should NOT pre-load topaz data if estimate region matches but industry does not', () => {
      const estFacadeStub = TestBed.inject(EstimatesFacade);
      estFacadeStub.selectedEstimates$ = of(<any>{ region: 'US', industry: 'Mechanical' });

      const topazSearchServiceStub = TestBed.inject(TopazSearchService);
      const fetchSpy = spyOn(topazSearchServiceStub, 'fetchProductLines');

      const fixture = TestBed.createComponent(ContentSearchDialogComponent);
      fixture.detectChanges();

      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('should NOT pre-load topaz data if estimate industry matches but region does not', () => {
      const estFacadeStub = TestBed.inject(EstimatesFacade);
      estFacadeStub.selectedEstimates$ = of(<any>{ region: 'CH', industry: 'Electrical' });

      const topazSearchServiceStub = TestBed.inject(TopazSearchService);
      const fetchSpy = spyOn(topazSearchServiceStub, 'fetchProductLines');

      const fixture = TestBed.createComponent(ContentSearchDialogComponent);
      fixture.detectChanges();

      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('should NOT pre-load topaz data if estimate industry and region do not match', () => {
      const estFacadeStub = TestBed.inject(EstimatesFacade);
      estFacadeStub.selectedEstimates$ = of(<any>{ region: 'UK', industry: 'Mechanical' });

      const topazSearchServiceStub = TestBed.inject(TopazSearchService);
      const fetchSpy = spyOn(topazSearchServiceStub, 'fetchProductLines');

      const fixture = TestBed.createComponent(ContentSearchDialogComponent);
      fixture.detectChanges();

      expect(fetchSpy).not.toHaveBeenCalled();
    });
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
    translocoService.translateObject = () => <any>'takeoff-item';

    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    contentSearchService.options.actions.addSearchItem = { text: '' };

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    // Assert
    expect(contentSearchService.options.actions.addSearchItem.text).toEqual('takeoff-item');
  });

  it('should configure content search to display the "Create New Item" button', () => {
    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    contentSearchService.options.actions.createNewItem.isVisible = false;

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    // Assert
    expect(contentSearchService.options.actions.createNewItem.isVisible).toBeTruthy();
  });

  it('should configure content search with a provider', () => {
    const providerFactory = TestBed.inject(StateService) as StateService;
    providerFactory.contentProviders$ = of(<any>[{ contentSearchConfig: { providerName: 'content-provider-name' } }]);

    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    contentSearchService.addContentProviders = jasmine.createSpy('addContentProviders');

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    // Act
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    // Assert
    expect(contentSearchService.addContentProviders).toHaveBeenCalledWith([{ providerName: 'content-provider-name' }]);
  });

  it('should close the dialog when an item is added', () => {
    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    // Act
    addItemSubject.next({ providerKey: '', data: {} });
    fixture.detectChanges();

    // Assert
    const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
    expect(contentSearch).toBeNull();
  });

  it('should request to create a custom item for the item that was selected in content search', () => {
    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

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

    // Act
    addItemSubject.next({ providerKey: 'building-data', data: { id: '1' } });
    fixture.detectChanges();

    // Assert
    expect(createCustomItemService.createCustomItemFromCatalog).toHaveBeenCalledWith('1', 'building-data');
  });

  it('should close the dialog when a new item is selected to be created.', () => {
    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    const createNewSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'createNewItem$').and.returnValue(createNewSubject.asObservable());

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    // Act
    createNewSubject.next();
    fixture.detectChanges();

    // Assert
    const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
    expect(contentSearch).toBeNull();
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
    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    const createNewSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'createNewItem$').and.returnValue(createNewSubject.asObservable());

    const fixture = TestBed.createComponent(ContentSearchDialogComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();
    const popup = fixture.debugElement
      .query(By.directive(DxPopupTestDoubleComponent))
      .injector.get(DxPopupTestDoubleComponent);
    popup.onInitialized.emit();

    component.createNewItemClick.emit = jasmine.createSpy('emit');
    // Act
    createNewSubject.next();
    fixture.detectChanges();

    // Assert
    expect(component.createNewItemClick.emit).toHaveBeenCalled();
  });

  it('should not be resizeable', () => {
    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    contentSearchService.options.actions.createNewItem.isVisible = false;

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
