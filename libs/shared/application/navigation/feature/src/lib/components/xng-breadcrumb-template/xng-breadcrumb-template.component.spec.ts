import { fakeAsync, flush, TestBed } from '@angular/core/testing';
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

  it('should display a list of breadcrumbs', () => {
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

    expect(breadcrumbs.length).toEqual(component.breadCrumbs.length);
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

    const breadcrumbText = fixture.debugElement.query(By.css('.breadcrumb')).nativeElement.innerText;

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

    expect(breadcrumbText).toEqual('en.breadcrumb.projects');
  });

  it('breadcrumbNavigateTo should call router navigate if parentUrl is undefined', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');

    const url = '/estimates';
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadcrumbNavigateTo(url, undefined);

    expect(navigateSpy).toHaveBeenCalledWith([url]);
  });

  it('breadcrumbNavigateTo should call router navigateByUrl and then navigate if parentUrl is defined', fakeAsync(() => {
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');
    const navigateByUrlSpy = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

    const url = '/estimates';
    const parentUrl = '/parentUrl';
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadcrumbNavigateTo(url, parentUrl);
    flush();

    expect(navigateByUrlSpy).toHaveBeenCalledWith(parentUrl, { skipLocationChange: true });
    expect(navigateSpy).toHaveBeenCalledWith([url]);
  }));
});
