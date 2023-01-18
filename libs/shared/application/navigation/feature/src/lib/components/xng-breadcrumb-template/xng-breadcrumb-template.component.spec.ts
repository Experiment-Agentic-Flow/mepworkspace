import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { XngBreadcrumbTemplateComponent } from './xng-breadcrumb-template.component';

describe('XngBreadcrumbTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [XngBreadcrumbTemplateComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should not display anything if there are no breadcrumbs', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [];
    fixture.detectChanges();
    const breadcrumbs = fixture.debugElement.query(By.css('span'));

    expect(breadcrumbs).toBeNull();
  });

  it('should display a link for each breadcrumb, if it is not the last one and if it has a path', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: null,
        path: '/projects',
        routeTranslationKey: 'projects',
      },
      {
        name: 'Project Name',
        path: 'projectId/estimates',
        routeTranslationKey: null,
      },
      {
        name: 'My estimate',
        path: null,
        routeTranslationKey: null,
      },
      {
        name: null,
        path: 'path',
        routeTranslationKey: 'takeoff',
      },
    ];
    fixture.detectChanges();

    const breadcrumbs = fixture.debugElement.queryAll(By.css('a'));

    expect(breadcrumbs.length).toEqual(2);
  });

  it('should not display a link if there is just one breadcrumb', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'Projects',
        path: '/projects',
        routeTranslationKey: 'projects',
      },
    ];
    fixture.detectChanges();

    const breadcrumbs = fixture.debugElement.queryAll(By.css('a'));

    expect(breadcrumbs.length).toEqual(0);
  });

  it('should display the breadcrumb.name if breadCrumb.routeTranslationKey is null', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'Projects',
        path: '/projects',
        routeTranslationKey: null,
      },
    ];

    fixture.detectChanges();

    const breadcrumbText = fixture.debugElement.query(By.css('.last-breadcrumb')).nativeElement.innerText;

    expect(breadcrumbText).toEqual(component.breadCrumbs[0].name);
  });

  it('should display the breadCrumb.routeTranslationKey if is not null', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: null,
        path: '/projects',
        routeTranslationKey: 'projects',
      },
    ];

    fixture.detectChanges();

    const breadcrumbText = fixture.debugElement.query(By.css('.last-breadcrumb')).nativeElement.innerText;

    expect(breadcrumbText).toEqual('en.leftNavigation.projects');
  });

  it('breadcrumbNavigateTo should call router navigate', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');

    const url = '/estimates';
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadcrumbNavigateTo(url);

    expect(navigateSpy).toHaveBeenCalledWith([url]);
  });
});
