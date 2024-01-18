import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { BomListGridComponent } from '../../components/bom-list-grid/bom-list-grid.component';

import { BomListComponent } from './bom-list.component';
import { RouterTestingModule } from '@angular/router/testing';
import { BomComponent } from '../bom/bom.component';

describe('BomListComponent', () => {
  let component: BomListComponent;
  let fixture: ComponentFixture<BomListComponent>;
  const projectsFacadeStub = {
    selectedProject$: of({}),
    bomSelected: () => {},
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        RouterTestingModule.withRoutes([{ path: 'bom', component: MockComponent(BomComponent) }]),
      ],
      declarations: [BomListComponent, MockComponent(MepBreadcrumbComponent), MockComponent(BomListGridComponent)],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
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

  it('should set this.breadCrumbs$, when project is selected', () => {
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    projectsFacade.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);

    fixture = TestBed.createComponent(BomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const breadcrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);

    expect(breadcrumbComponent.breadcrumbList.length).toEqual(3);
  });

  it('should set this.breadCrumbs$ without projects link , when project is not selected', async () => {
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    projectsFacade.selectedProject$ = of(undefined);

    fixture = TestBed.createComponent(BomListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnInit();
    const breadcrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);
    expect(breadcrumbComponent.breadcrumbList.length).toEqual(3);
    expect(breadcrumbComponent.breadcrumbList[1].name).toEqual(undefined);
  });
});
