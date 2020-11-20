import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { EMPTY, of } from 'rxjs';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchService, SharedContentSearchTestDoublesModule } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';

describe('TakeoffSearchComponent', () => {
  let component: TakeoffSearchComponent;
  let fixture: ComponentFixture<TakeoffSearchComponent>;

  beforeEach(async(() => {
    const providerFactoryStub = {
      get contentProvider$() {
        return of();
      }
    };

    const contentSearchServiceStub = {
      addContentProvider() {}
    };

    TestBed.configureTestingModule({
      imports: [SharedContentSearchTestDoublesModule, HcuiEstimateTakeoffUiModule],
      declarations: [TakeoffSearchComponent],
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

  it('should add the content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'contentProvider$').and.returnValue(of(<any>{}));

    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addContentProviderSpy = spyOn(contentSearchService, 'addContentProvider').and.callFake(() => {});

    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(addContentProviderSpy).toHaveBeenCalled();
  });
});
