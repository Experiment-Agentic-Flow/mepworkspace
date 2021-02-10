import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { of } from 'rxjs';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchComponent, ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { MockComponent } from 'ng-mocks';
import { TranslocoService } from '@ngneat/transloco';

describe('TakeoffSearchComponent', () => {
  let component: TakeoffSearchComponent;
  let fixture: ComponentFixture<TakeoffSearchComponent>;

  beforeEach(async(() => {
    const providerFactoryStub = {
      get contentProviders$() {
        return of();
      }
    };

    const contentSearchServiceStub = {
      options: {
        persistSearchState: false,
        actions: {
          addSearchItem: {},
        }
      },
      addContentProviders() { },
      addContentProvider() { }
    };
    const translocoServceStub = {
      translateObject() { },
      config: {
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffUiModule.forRoot()],
      declarations: [TakeoffSearchComponent, MockComponent(ContentSearchComponent)],
      providers: [
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => providerFactoryStub },
        { provide: TranslocoService, useFactory: () => translocoServceStub },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add the content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(<any>[{}]));

    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addContentProviderSpy = spyOn(contentSearchService, 'addContentProvider').and.callFake(() => { });

    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(addContentProviderSpy).toHaveBeenCalled();
  });


  it('should add selected button text for takeoff in content serach', () => {
    const translocoService = TestBed.inject(TranslocoService)
    translocoService.translateObject = () => <any>'add-takeoff-button';

    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    contentSearchService.options.actions.addSearchItem = { text: '' };

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();

    expect(contentSearchService.options.actions.addSearchItem.text).toEqual('add-takeoff-button');
  });
});
