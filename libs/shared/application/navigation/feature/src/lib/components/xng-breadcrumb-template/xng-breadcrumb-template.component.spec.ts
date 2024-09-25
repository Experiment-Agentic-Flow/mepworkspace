import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { XngBreadcrumbTemplateComponent } from './xng-breadcrumb-template.component';

describe('XngBreadcrumbTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [XngBreadcrumbTemplateComponent],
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

  it('should display the breadcrumb.name', async () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'Projects',
        path: '/projects',
      },
    ];
    await fixture.whenStable();
    fixture.detectChanges();

    const breadcrumbText = fixture.debugElement.query(By.css('.breadcrumb')).nativeElement.textContent.trim();

    expect(breadcrumbText).toEqual(component.breadCrumbs[0].name);
  });

  it('breadcrumbNavigateTo should call router navigate if parentUrl is undefined', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');

    const url = '/estimates';
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadcrumbNavigateTo(url, undefined);

    expect(navigateSpy).toHaveBeenCalledWith([url]);
  });

  it('breadcrumbNavigateTo should call router navigateByUrl and then navigate if parentUrl is defined', () => {
    jest.useFakeTimers();
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');
    const navigateByUrlSpy = jest.spyOn(router, 'navigateByUrl').mockReturnValue(Promise.resolve(true));

    const url = '/estimates';
    const parentUrl = '/parentUrl';
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadcrumbNavigateTo(url, parentUrl);
    jest.advanceTimersByTime(1000);

    return Promise.resolve().then(() => {
      expect(navigateByUrlSpy).toHaveBeenCalledWith(parentUrl, { skipLocationChange: true });
      expect(navigateSpy).toHaveBeenCalledWith([url]);
    });
  });
});
