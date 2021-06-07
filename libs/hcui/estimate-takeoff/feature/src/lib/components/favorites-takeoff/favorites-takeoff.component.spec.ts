import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { FavoritesTakeoffComponent } from './favorites-takeoff.component';
import { ContentSearchComponent, ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { MockComponent } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('favoritesTakeoffComponent', () => {
  let component: FavoritesTakeoffComponent;
  let fixture: ComponentFixture<FavoritesTakeoffComponent>;

  beforeEach(waitForAsync(() => {

    const translocoServceStub = {
      translate() {},
      translateObject() {},
      config: {
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    const contentSearchServiceStub = {
      options: {
        persistSearchState: false,
        actions: {
          addSearchItem: {},
        }
      },
      addSearchProvider() {},
      addSearchProviders() {}
    };

    const estimateTakeoffStateServiceStub = <any>{
      favoritesContentProviders$: of()
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        FavoritesTakeoffComponent, 
        MockComponent(ContentSearchComponent)
      ],
      providers: [
        { provide: StateService, useFactory: () => estimateTakeoffStateServiceStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {

    it('should customize content search add selected button text for takeoff', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translateObject = () => <any>'add-takeoff-button';
  
      const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
      contentSearchService.options.actions.addSearchItem = { text: '' };
      spyOn(contentSearchService, 'addSearchProviders');

      const stateService: StateService = TestBed.inject(StateService);
      stateService.favoritesContentProviders$ = EMPTY;
      
      component.ngOnInit();
  
      expect(contentSearchService.options.actions.addSearchItem.text).toEqual('add-takeoff-button');
    });


    it('should add the favorites content provider using the provider configuration', () => {
      const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
      const addSpy = spyOn(contentSearchService, 'addSearchProviders');
      const stateService: StateService = TestBed.inject(StateService);
      const mockProvider = <any>{ id: 'abc123', contentSearchConfig: { providerKey: 'favorites' } };
      stateService.favoritesContentProviders$ = of([mockProvider]);

      component.ngOnInit();
  
      expect(addSpy).toHaveBeenCalledWith([mockProvider.contentSearchConfig]);
    });
  });
});
