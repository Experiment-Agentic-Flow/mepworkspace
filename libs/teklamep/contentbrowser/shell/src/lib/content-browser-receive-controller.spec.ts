import { ContentBrowserReceiveController } from './content-browser-receive-controller';
import { ContentBrowserFacade } from './+state/content-browser.facade';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';

describe('ContentBrowserReceiveController', () => {
  let receiveController: ContentBrowserReceiveController;
  let cbFacadeSpy: jasmine.SpyObj<ContentBrowserFacade>;
  let errorHandlerService: jasmine.SpyObj<ErrorHandlerService>;;

  beforeEach(() => {
    cbFacadeSpy = jasmine.createSpyObj<ContentBrowserFacade>('ContentBrowserFacade', [
      'InitializeEditMode',
      'LoadPreselectedProductType',
      'LoadPreselectedComponentGroup',
      'resetErrorsAndWarnings'
    ]);
    errorHandlerService = jasmine.createSpyObj<ErrorHandlerService>('ErrorHandlerService',['resetErrorsAndWarnings']);

    receiveController = new ContentBrowserReceiveController(cbFacadeSpy,errorHandlerService);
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
});
