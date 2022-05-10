/* tslint:disable:no-unused-variable */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { AssemblyContentSearchComponent } from './assembly-content-search.component';


describe('AssemblyContentSearchComponent', () => {
  let component: AssemblyContentSearchComponent;
  let fixture: ComponentFixture<AssemblyContentSearchComponent>;

  const stateServiceStub = MockService(StateService, {
    contentProviders$: EMPTY,
  });

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AssemblyContentSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(AssemblyDetailsGridComponent),
      ],
      imports: [
        DxToolbarModule,
        AngularSvgIconModule,
        HttpClientTestingModule,
        TranslocoTestingModule
      ],
      providers: [
        {
          provide: StateService,
          useFactory: () =>
            stateServiceStub
        }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add the content search configuration for each content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.contentProviders$ = of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } },
    ]);

    const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    fixture.detectChanges();

    const contentSearchComponent = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    expect(contentSearchComponent.options.providers).toEqual(<any>[
      { providerKey: 'first' },
      { providerKey: 'second' },
    ]);
  });

});
