import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { BreadcrumbPanelComponent } from './breadcrumb-panel.component';

describe('BreadcrumbPanelComponent', () => {
  let component: BreadcrumbPanelComponent;
  let fixture: ComponentFixture<BreadcrumbPanelComponent>;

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
      declarations: [BreadcrumbPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BreadcrumbPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Breadcrumb Panel Component Inputs', () => {
  });

  describe('Breadcrumb Panel Component Outputs', () => {
  });
});
