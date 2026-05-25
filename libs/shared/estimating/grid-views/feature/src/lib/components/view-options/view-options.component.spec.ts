import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { signal, WritableSignal } from '@angular/core';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of, BehaviorSubject } from 'rxjs';
import { ViewOptionsComponent } from './view-options.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('ViewOptionsComponent', () => {
  let component: ViewOptionsComponent;
  let fixture: ComponentFixture<ViewOptionsComponent>;
  let toastService: MepToastService;
  let mepDialogService: MepDialogService;
  let isGridEditedSignal: WritableSignal<boolean>;
  let gridViewsFacade: GridViewsFacade;

  beforeEach(async () => {
    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    mepDialogService = MockService(MepDialogService);
    spyOnAllFunctions(mepDialogService);

    isGridEditedSignal = signal(false);

    gridViewsFacade = MockService(GridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY,
      saveGridViewSuccessEvent$: EMPTY,
      deleteGridViewSuccessEvent$: EMPTY,
      updateGridViewFailureEvent$: EMPTY,
      saveGridViewFailureEvent$: EMPTY,
      setGridEdited: (isEdited: boolean) => isGridEditedSignal.set(isEdited),
      isGridEdited: isGridEditedSignal,
    });
    spyOnAllFunctions(gridViewsFacade);

    await TestBed.configureTestingModule({
      imports: [
        ViewOptionsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: GridViewsFacade, useValue: gridViewsFacade },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: MepToastService, useValue: toastService },
        provideZoneChangeDetection(),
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
    component.onItemClick({ itemData: { linkAttr: { 'data-id': component.optionsIds.saveAs } } });

    expect(gridViewsFacade.showCreateViewDialog).toHaveBeenCalledWith(true);
  });

  it('on discard changes option Click', () => {
    (mepDialogService.customDialog as jest.Mock).mockReturnValue({ afterClosed$: of(true) });

    createComponent();

    const discardChangesSpy = jest.spyOn(component.discardViewChanges, 'emit');
    component.currentView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };

    component.onItemClick({ itemData: { linkAttr: { 'data-id': component.optionsIds.discardChanges } } });

    expect(gridViewsFacade.setGridEdited).toHaveBeenCalledWith(false);
    expect(discardChangesSpy).toHaveBeenCalled();
  });

  it('should set enable save as flag accordingly on grid edit change', () => {
    isGridEditedSignal.set(true);

    createComponent();
    expect(component.disableSaveAndDiscard()).toBeFalsy();
  });

  it('should set disable save as flag accordingly on grid edit change', () => {
    isGridEditedSignal.set(false);

    createComponent();
    expect(component.disableSaveAndDiscard()).toBeTruthy();
  });

  it('should assign selected view from grid view service and set current view', () => {
    const view: View = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
    gridViewsFacade.selectedView$ = of(view);

    createComponent();
    expect(component.currentView).toBe(view);
  });

  it('on save changes option Click', () => {
    createComponent();
    const saveViewChangesSpy = jest.spyOn(component.saveViewChanges, 'emit');

    component.onItemClick({ itemData: { linkAttr: { 'data-id': component.optionsIds.saveChanges } } });

    expect(saveViewChangesSpy).toHaveBeenCalled();
  });

  it('deletedView$ should remove edited tag from views selector and display success toast message', () => {
    const deletedView = { id: 'view-id', name: 'view-name' };
    gridViewsFacade.deleteGridViewSuccessEvent$ = of(deletedView);

    createComponent();

    expect(gridViewsFacade.setGridEdited).toHaveBeenCalledWith(false);
    expect(toastService.success).toHaveBeenCalledWith('gridViewsFeature.deleteDialog.viewDeleted');
  });

  it('should delete view when user click delete view option', () => {
    (mepDialogService.customDialog as jest.Mock).mockReturnValue({ afterClosed$: of(true) });
    createComponent();

    component.currentView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
    component.onItemClick({ itemData: { linkAttr: { 'data-id': component.optionsIds.deleteView } } });

    expect(gridViewsFacade.deleteGridView).toHaveBeenCalledWith(component.currentView.id);
  });

  describe('Save view event', () => {
    it('should show toast message when view is saved', () => {
      const view = { name: 'User View' } as View;
      gridViewsFacade.saveGridViewSuccessEvent$ = of(view);

      createComponent();

      expect(toastService.success).toHaveBeenCalledWith('gridViewsFeature.createView.successMessage');
    });

    it('should NOT show toast message when the default view is saved', () => {
      const view = { name: 'User View', isDefaultView: true } as View;
      gridViewsFacade.saveGridViewSuccessEvent$ = of(view);

      createComponent();

      expect(toastService.success).not.toHaveBeenCalledWith('gridViewsFeature.createView.successMessage');
    });
  });

  describe('view options behavior based on disabled state', () => {
    it('should expose disabled input as true when set', () => {
      createComponent();
      component.disabled = true;
      fixture.detectChanges();

      expect(component.disabled).toBeTrue();
    });

    it('should expose disabled input as false when not set', () => {
      createComponent();
      component.disabled = false;
      fixture.detectChanges();

      expect(component.disabled).toBeFalse();
    });
  });

  describe('Save changes failure toast', () => {
    it('should call toastService.error when updateGridViewFailureEvent$ emits', () => {
      // Arrange
      const failureSubject = new BehaviorSubject<void>(undefined);
      gridViewsFacade.updateGridViewFailureEvent$ = failureSubject.asObservable();
      gridViewsFacade.saveGridViewFailureEvent$ = EMPTY;
      createComponent();

      // Act
      failureSubject.next();

      // Assert
      expect(toastService.error).toHaveBeenCalledWith('gridViewsFeature.views.saveChangesFailureToast');
    });

    it('should call toastService.error when saveGridViewFailureEvent$ emits', () => {
      // Arrange
      const failureSubject = new BehaviorSubject<void>(undefined);
      gridViewsFacade.saveGridViewFailureEvent$ = failureSubject.asObservable();
      gridViewsFacade.updateGridViewFailureEvent$ = EMPTY;
      createComponent();

      // Act
      failureSubject.next();

      // Assert
      expect(toastService.error).toHaveBeenCalledWith('gridViewsFeature.views.saveChangesFailureToast');
    });

    it('should not call toastService.error when no failure events emit', () => {
      // Arrange
      gridViewsFacade.updateGridViewFailureEvent$ = EMPTY;
      gridViewsFacade.saveGridViewFailureEvent$ = EMPTY;
      createComponent();

      // Assert
      expect(toastService.error).not.toHaveBeenCalled();
    });
  });
});
