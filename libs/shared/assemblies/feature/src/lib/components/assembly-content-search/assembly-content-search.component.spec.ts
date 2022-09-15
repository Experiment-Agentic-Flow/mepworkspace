/* tslint:disable:no-unused-variable */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { AssemblyContentSearchComponent } from './assembly-content-search.component';

describe('AssemblyContentSearchComponent', () => {
  let component: AssemblyContentSearchComponent;
  let fixture: ComponentFixture<AssemblyContentSearchComponent>;

  const stateServiceStub = MockService(StateService, {
    contentProviders$: EMPTY,
  });

  const assembliesFacadeStub = {
    addAssemblyItem() {},
    addAssemblyItemIn3D() {},
    addTopazItem() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AssemblyContentSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(AssemblyDetailsGridComponent),
      ],
      imports: [DxToolbarModule, AngularSvgIconModule, HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        {
          provide: StateService,
          useFactory: () => stateServiceStub,
        },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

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

  describe('onContentSearchReady', () => {
    it('should call AssembliesFacade.addAssemblyItemIn3D  when an assembly search result is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);

      const addAssemblyItemSpy = spyOn(assembliesFacade, 'addAssemblyItemIn3D').and.callFake(() => {});
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();
      fixture.componentInstance.onContentSearchReady(searchOptions);

      // Act
      addItemSubject.next({
        data: {
          longDescription: 'desc',
          size: '1/2',
          measureType: 'CNT',
          pricePerUnit: 1000,
        },
      });
      fixture.detectChanges();
      expect(addAssemblyItemSpy).toHaveBeenCalled();
    });

    it('should call AssembliesFacade.addAssemblyItemIn3D  with default values when an assembly search result is added and the values are undefined', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);

      const addAssemblyItemSpy = spyOn(assembliesFacade, 'addAssemblyItemIn3D').and.callFake(() => {});
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();
      fixture.componentInstance.onContentSearchReady(searchOptions);

      const assemblyItem = {
        itemDescription: 'desc',
        size: '1/2',
        measureType: 'CNT',
        laborHours: undefined,
        usPrice: undefined,
        priceLaborUnit: 0,
        id: 'assembly ID',
        topazId: 'assembly ID',
      };
      addItemSubject.next({ data: assemblyItem });

      fixture.detectChanges();

      expect(addAssemblyItemSpy).toHaveBeenCalledWith({
        itemDescription: 'desc',
        size: '1/2',
        labor: 0,
        price: 0,
        priceLaborUnit: 1,
        id: 'assembly ID',
      });
    });

    it('should call assembliesFacade.addTopazItem  when an topaz search result is added', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);

      const addAssemblyItemSpy = spyOn(assembliesFacade, 'addTopazItem').and.callFake(() => {});
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();
      fixture.componentInstance.onContentSearchReady(searchOptions);

      // Act
      addItemSubject.next({
        data: {
          longDescription: 'desc',
          size: '1/2',
          measureType: 'CNT',
          pricePerUnit: 1000,
        },
      });
      fixture.detectChanges();
      expect(addAssemblyItemSpy).toHaveBeenCalled();
    });
  });
});
