import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NavigationOriginService } from './navigation-origin.service';

describe('NavigationOriginService', () => {
  let service: NavigationOriginService;
  let router: Router;

  beforeEach(() => {
    const navigate = jest.fn().mockResolvedValue(true);
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { navigate } }],
    });
    service = TestBed.inject(NavigationOriginService);
    router = TestBed.inject(Router);
  });

  it('should navigate to stored commands', () => {
    service.setReturnTarget(['/work-packages']);
    service.navigateBack(router);
    expect(router.navigate).toHaveBeenCalledWith(['/work-packages']);
  });

  it('should fall back to /projects when no origin is set', () => {
    service.clearReturnTarget();
    service.navigateBack(router);
    expect(router.navigate).toHaveBeenCalledWith(['/projects']);
  });

  it('should navigate with stored query params', () => {
    service.setReturnTarget(['/projects', 'acme'], { tab: 'dashboard' });
    service.navigateBack(router);
    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'acme'], {
      queryParams: { tab: 'dashboard' },
    });
  });

  it('should merge return query params when a target exists', () => {
    service.setReturnTarget(['/projects', 'acme'], { tab: 'dashboard' });
    service.mergeReturnQueryParams({ tab: 'work-packages' });
    service.navigateBack(router);
    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'acme'], {
      queryParams: { tab: 'work-packages' },
    });
  });

  it('should not merge when no return target is set', () => {
    service.clearReturnTarget();
    service.mergeReturnQueryParams({ tab: 'work-packages' });
    service.navigateBack(router);
    expect(router.navigate).toHaveBeenCalledWith(['/projects']);
  });

  it('should navigate back to focus target (viewer) when set', () => {
    service.setFocusReturnTarget(['/viewer-3d'], { projectId: 'tc-1' });
    service.navigateBackFromFocus(router);
    expect(router.navigate).toHaveBeenCalledWith(['/viewer-3d'], {
      queryParams: { projectId: 'tc-1' },
    });
  });

  it('should navigate to viewer without query params when focus target has none', () => {
    service.setFocusReturnTarget(['/viewer-3d']);
    service.navigateBackFromFocus(router);
    expect(router.navigate).toHaveBeenCalledWith(['/viewer-3d']);
  });

  it('should fall back to primary return when focus target is not set', () => {
    service.setReturnTarget(['/projects', 'acme'], { tab: 'dashboard' });
    service.navigateBackFromFocus(router);
    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'acme'], {
      queryParams: { tab: 'dashboard' },
    });
  });
});
