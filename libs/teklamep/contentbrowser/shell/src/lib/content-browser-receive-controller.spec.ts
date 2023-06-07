import { ContentBrowserReceiveController } from './content-browser-receive-controller';
import { ContentBrowserFacade } from './+state/content-browser.facade';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { Router } from '@angular/router';
import { fakeAsync, tick } from '@angular/core/testing';

describe('ContentBrowserReceiveController', () => {
  let receiveController: ContentBrowserReceiveController;
  let cbFacadeSpy: jasmine.SpyObj<ContentBrowserFacade>;
  let errorHandlerSpy: jasmine.SpyObj<ErrorHandlerService>;;
  let routerSpy: jasmine.SpyObj<Router>;
  let testFunction: jasmine.Spy<() => {}>;

  beforeEach(() => {
    testFunction = jasmine.createSpy('initFunction', () => {});
    cbFacadeSpy = jasmine.createSpyObj<ContentBrowserFacade>('ContentBrowserFacade', [
      'InitializeEditMode',
      'LoadPreselectedProductType',
      'LoadPreselectedComponentGroup',
      'updateSelectedFilters',
      'changeSelectedEntity',
      'resetEditEntity',
      'resetErrorsAndWarnings'
    ]);
    errorHandlerSpy = jasmine.createSpyObj<ErrorHandlerService>('ErrorHandlerService', ['resetErrorsAndWarnings']);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    receiveController = new ContentBrowserReceiveController(cbFacadeSpy, routerSpy , errorHandlerSpy,testFunction);
  });

  it('should call initialize edit mode when the obj has a trimbleId', () => {
      const trimbleId = 'trimbleId';
    receiveController.initialize({
      accessToken: '',
      consent: '',
      featureFlags: undefined,
      isEditMode: true,
      preselectedComponentGroup: 'component group',
      preselectedProductType: 'product type',
      trimbleIdForEdit: trimbleId,
    });

    expect(cbFacadeSpy.InitializeEditMode).toHaveBeenCalledOnceWith(trimbleId);
    expect(cbFacadeSpy.LoadPreselectedProductType).not.toHaveBeenCalled();
    expect(cbFacadeSpy.LoadPreselectedComponentGroup).not.toHaveBeenCalled();
  });

  it('should call preselected product type when the obj has a product type and no trimble id', () => {
    const productType = 'Valve';
     receiveController.initialize({
      accessToken: '',
      consent: '',
      featureFlags: undefined,
      isEditMode: true,
      preselectedComponentGroup: 'component group',
      preselectedProductType: productType,
      trimbleIdForEdit: '',
    });

    expect(cbFacadeSpy.InitializeEditMode).not.toHaveBeenCalled();
    expect(cbFacadeSpy.LoadPreselectedProductType).toHaveBeenCalledOnceWith(productType);
    expect(cbFacadeSpy.LoadPreselectedComponentGroup).not.toHaveBeenCalled();
  });

  it('should call preselected component group when the obj has a component group and no trimble id or product type', () => {
    const componentGroup = 'component group';
     receiveController.initialize({
      accessToken: '',
      consent: '',
      featureFlags: undefined,
      isEditMode: true,
      preselectedComponentGroup: componentGroup,
      preselectedProductType: '',
      trimbleIdForEdit: '',
    });

    expect(cbFacadeSpy.InitializeEditMode).not.toHaveBeenCalled();
    expect(cbFacadeSpy.LoadPreselectedProductType).not.toHaveBeenCalled();
    expect(cbFacadeSpy.LoadPreselectedComponentGroup).toHaveBeenCalledOnceWith(componentGroup);
  });

  it('should navigate to selector page and reset to initial state when no trimble id, product type or component group', fakeAsync(() => {
    routerSpy.navigate.and.returnValue(Promise.resolve(true));

    receiveController.initialize({
      accessToken: '',
      consent: '',
      featureFlags: undefined,
      isEditMode: true,
      preselectedComponentGroup: '',
      preselectedProductType: '',
      trimbleIdForEdit: '',
    });

    tick();

    expect(cbFacadeSpy.updateSelectedFilters).toHaveBeenCalledOnceWith([]);
    expect(cbFacadeSpy.changeSelectedEntity).toHaveBeenCalledOnceWith({});
    expect(cbFacadeSpy.resetEditEntity).toHaveBeenCalled();
    expect(testFunction).toHaveBeenCalled();
  }));
});
