import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxButtonComponent, DxMenuComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ViewOptionsComponent } from './view-options.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { By } from '@angular/platform-browser';

describe('ViewOptionsComponent', () => {
  let component: ViewOptionsComponent;
  let fixture: ComponentFixture<ViewOptionsComponent>;
  let toastService: MepToastService;
  let mepDialogService: MepDialogService;
  let stateService: StateService;
  let mepGridViewsFacade: MepGridViewsFacade;

  beforeEach(async () => {
    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    mepDialogService = MockService(MepDialogService);
    spyOnAllFunctions(mepDialogService);

    stateService = MockService(StateService, {
      isGridEdited$: EMPTY,
      setGridEdited: () => {},
    });
    spyOnAllFunctions(stateService);

    mepGridViewsFacade = MockService(MepGridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY,
      saveMepGridViewSuccessEvent$: EMPTY,
      deleteMepGridViewSuccessEvent$: EMPTY
    });
    spyOnAllFunctions(mepGridViewsFacade);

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
      declarations: [ViewOptionsComponent, MockComponent(DxMenuComponent), MockComponent(DxButtonComponent)],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacade },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: MepToastService, useValue: toastService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ViewOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set menuItemsShown to true', () => {
    createComponent();
    component.onSubmenuShown();

    expect(component.menuItemsShown).toBeTrue();
  });

  it('should set menuItemsShown to false', () => {
    createComponent();
    component.onSubmenuHidden();

    expect(component.menuItemsShown).toBeFalse();
  });

  it('on Save as option Click', () => {
    createComponent();
    component.onItemClick({ itemData: { id: component.optionsIds.saveAs } });

    expect(mepGridViewsFacade.showCreateViewDialog).toHaveBeenCalledWith(true);
  });

  it('on discard changes option Click', () => {
    (mepDialogService.customDialog as jest.Mock).mockReturnValue({ afterClosed$: of(true) });

    createComponent();

    const discardChangesSpy = jest.spyOn(component.discardViewChanges, 'emit');
    component.currentView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };

    component.onItemClick({ itemData: { id: component.optionsIds.discardChanges } });

    expect(stateService.setGridEdited).toHaveBeenCalledWith(false);
    expect(discardChangesSpy).toHaveBeenCalled();
  });

  it('should set enable save as flag accordingly on grid edit change', () => {
    stateService.isGridEdited$ = of(true);

    createComponent();
    expect(component.disableSaveAndDiscard).toBeFalsy();
  });

  it('should set disable save as flag accordingly on grid edit change', () => {
    stateService.isGridEdited$ = of(false);

    createComponent();
    expect(component.disableSaveAndDiscard).toBeTruthy();
  });

  it('should assign selected view from grid view service and set current view', () => {
    const view: View = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
    mepGridViewsFacade.selectedView$ = of(view);

    createComponent();
    expect(component.currentView).toBe(view);
  });

  it('on save changes option Click', () => {
    createComponent();
    const saveViewChangesSpy = jest.spyOn(component.saveViewChanges, 'emit');

    component.onItemClick({ itemData: { id: component.optionsIds.saveChanges } });

    expect(saveViewChangesSpy).toHaveBeenCalled();
  });

  it('deletedView$ should remove edited tag from views selector and display success toast message', () => {
    const deletedView = { id: 'view-id', name: 'view-name' };
    mepGridViewsFacade.deleteMepGridViewSuccessEvent$ = of(deletedView);

    createComponent();

    expect(stateService.setGridEdited).toHaveBeenCalledWith(false);
    expect(toastService.success).toHaveBeenCalledWith('mepGridViewsFeature.deleteDialog.viewDeleted');
  });

  it('should delete view when user click delete view option', () => {
    (mepDialogService.customDialog as jest.Mock).mockReturnValue({ afterClosed$: of(true) });
    createComponent();

    component.currentView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
    component.onItemClick({ itemData: { id: component.optionsIds.deleteView } });

    expect(mepGridViewsFacade.deleteMepGridView).toHaveBeenCalledWith(component.currentView.id);
  });

  describe('Save view event', () => {
    it('should show toast message when view is saved', () => {
      const view = { name: 'User View' } as View;
      mepGridViewsFacade.saveMepGridViewSuccessEvent$ = of(view);
  
      createComponent();
  
      expect(toastService.success).toHaveBeenCalledWith('mepGridViewsFeature.createView.successMessage');
    });

    it('should NOT show toast message when the default view is saved', () => {
      const view = { name: 'User View', isDefaultView: true } as View;
      mepGridViewsFacade.saveMepGridViewSuccessEvent$ = of(view);
  
      createComponent();
  
      expect(toastService.success).not.toHaveBeenCalledWith('mepGridViewsFeature.createView.successMessage');
    });
  });

  describe('view options behavior based on disabled state', () => {
    it('should set disabled property on menu when disabled input is true', () => {
      // Arrange
      createComponent();
      component.disabled = true;
      fixture.detectChanges();

      // Act
      const menu = fixture.debugElement.query(By.css('dx-menu'));

      // Assert - verify the disabled property is bound correctly
      expect(menu.componentInstance.disabled).toBeTrue();
    });

    it('should not set disabled property on menu when disabled input is false', () => {
      // Arrange
      createComponent();
      component.disabled = false;
      fixture.detectChanges();

      // Act
      const menu = fixture.debugElement.query(By.css('dx-menu'));

      // Assert
      expect(menu.componentInstance.disabled).toBeFalse();
    });
  });
});
