import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/ui';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { BomListGridComponent } from '../../../components/bom-list-grid/bom-list-grid.component';

import { BomListComponent } from './bom-list.component';

describe('BomListComponent', () => {
  let component: BomListComponent;
  let fixture: ComponentFixture<BomListComponent>;
  const projectsFacadeStub = <SxuiProjectsFacade>{
    selectedProject$: of(<ProjectResponse>{}),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [BomListComponent, MockComponent(NavigationBreadcrumbsComponent), MockComponent(BomListGridComponent)],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set this.breadCrumbs$, when project is selected', async () => {
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    projectsFacade.selectedProject$ = of(<ProjectResponse>{ name: 'test-project' });

    fixture = TestBed.createComponent(BomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnInit();
    const breadcrumbComponent = fixture.debugElement
      .query(By.directive(NavigationBreadcrumbsComponent))
      .injector.get(NavigationBreadcrumbsComponent);
    expect(breadcrumbComponent.breadcrumbList.length).toEqual(3);
  });

  it('should set this.breadCrumbs$ without projects link , when project is  not selected', async () => {
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    projectsFacade.selectedProject$ = of(undefined);

    fixture = TestBed.createComponent(BomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnInit();
    const breadcrumbComponent = fixture.debugElement
      .query(By.directive(NavigationBreadcrumbsComponent))
      .injector.get(NavigationBreadcrumbsComponent);
    expect(breadcrumbComponent.breadcrumbList.length).toEqual(3);
    expect(breadcrumbComponent.breadcrumbList[1].name).toEqual(undefined);
  });
});
