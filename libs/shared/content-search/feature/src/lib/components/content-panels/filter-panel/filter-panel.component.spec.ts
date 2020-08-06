import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { FilterPanelComponent } from './filter-panel.component';
import { Directive, Input } from '@angular/core';

describe('FilterPanelComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let component: FilterPanelComponent;
  let fixture: ComponentFixture<FilterPanelComponent>;

  beforeEach(async(() => {
    const componentCreatorServiceStub = <any>{
      loadComponent() {
        return EMPTY;
      }
    };

    const contentproviderFacadeStub = <any>{
      selectedContentProvider$: EMPTY
    };

    TestBed.configureTestingModule({
      declarations: [FilterPanelComponent, ContentHostDirective, BusyStubDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the filter panel component for the currently selected provider', () => {
    const contentProviderService = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
    contentProviderService.selectedContentProvider$ = of(<any>{ id: '1' });
    const componentCreatorService = TestBed.get(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(of(<any>{}));

    component.ngOnInit();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchFilter'
    );
  });

  describe('Filter Panel Component Inputs', () => {
  });

  describe('Filter Panel Component Outputs', () => {
  });
});
