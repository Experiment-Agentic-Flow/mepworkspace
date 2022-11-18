import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { AppMenuComponent } from '../app-menu/app-menu.component';
import { XngBreadcrumbTemplateComponent } from './xng-breadcrumb-template.component';

describe('XngBreadcrumbTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [XngBreadcrumbTemplateComponent, MockComponent(AppMenuComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should translate projects if there are any breadcrumbs', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, 'translate')
      .withArgs('leftNavigation.projects')
      .and.returnValue('ProjectsEnGb');

    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'ProjectsEnUs',
        path: '/projects',
      },
    ];
    fixture.detectChanges();

    expect(component.breadCrumbs[0].name).toEqual('ProjectsEnGb');
    expect(translateSpy).toHaveBeenCalledTimes(1);
  });

  it('should not translate projects if there are no breadcrumbs', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, 'translate')
      .withArgs('leftNavigation.projects')
      .and.returnValue('ProjectsEnGb');

    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [];
    fixture.detectChanges();

    expect(translateSpy).toHaveBeenCalledTimes(0);
  });

  it('should not display anything if there are no breadcrumbs', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [];
    fixture.detectChanges();
    const breadcrumbs = fixture.debugElement.query(By.css('xng-breadcrumb'));

    expect(breadcrumbs).toBeNull();
  });

  it('should display a link for each breadcrumb, except the last one', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'Projects',
        path: '/projects',
      },
      {
        name: 'Estimate',
        path: '/estimates',
      },
    ];
    fixture.detectChanges();

    const breadcrumbs = fixture.debugElement.queryAll(By.css('a'));

    expect(breadcrumbs.length).toEqual(component.breadCrumbs.length - 1);
  });

  it('should not display a link if there is just one breadcrumb', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'Projects',
        path: '/projects',
      }
    ];
    fixture.detectChanges();

    const breadcrumbs = fixture.debugElement.queryAll(By.css('a'));

    expect(breadcrumbs.length).toEqual(0);
  });
});
