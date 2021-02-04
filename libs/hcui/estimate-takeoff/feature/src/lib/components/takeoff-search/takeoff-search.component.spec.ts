import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { of } from 'rxjs';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchComponent, ContentSearchService} from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { MockComponent } from 'ng-mocks';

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
      },
      addContentProviders() { },
      addContentProvider() { }
    };

    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffUiModule.forRoot()],
      declarations: [TakeoffSearchComponent, MockComponent(ContentSearchComponent)],
      providers: [
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => providerFactoryStub }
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

  it('should add the content search configuration for each content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } }
    ]));

    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addContentProviderSpy = spyOn(contentSearchService, 'addContentProvider').and.callFake(() => { });

    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(addContentProviderSpy.calls.allArgs()).toEqual([
      <any>[{ providerKey: 'first' }], 
      <any>[{ providerKey: 'second' }]
    ]);
  });
});
