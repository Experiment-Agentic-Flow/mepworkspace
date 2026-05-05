import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsFacade } from '@hcworkspace/fabui/shared/settings/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { Observable, Subject } from 'rxjs';

import { ShopStructureComponent } from './shop-structure.component';

describe('ShopStructureComponent', () => {
  let fixture: ComponentFixture<ShopStructureComponent>;
  let component: ShopStructureComponent;
  let workshopsSubject: Subject<{ id: string; name: string }[]>;
  let createWorkshopFailureSubject: Subject<{ error: unknown; isConflict: boolean }>;
  let patchWorkshopNameFailureSubject: Subject<{ error: unknown; isConflict: boolean }>;
  let createWorkshopSuccessSubject: Subject<{ workshop: { id: string; name: string } }>;
  let patchWorkshopNameSuccessSubject: Subject<{ workshop: { id: string; name: string } }>;
  let deleteWorkshopSuccessSubject: Subject<{ id: string }>;
  let deleteWorkshopFailureSubject: Subject<void>;
  let toastService: { success: jest.Mock; error: jest.Mock };
  let settingsFacade: {
    workshops$: Observable<{ id: string; name: string }[]>;
    createWorkshopSuccess$: Observable<{ workshop: { id: string; name: string } }>;
    createWorkshopFailure$: Observable<{ error: unknown; isConflict: boolean }>;
    patchWorkshopNameSuccess$: Observable<{ workshop: { id: string; name: string } }>;
    patchWorkshopNameFailure$: Observable<{ error: unknown; isConflict: boolean }>;
    deleteWorkshopSuccess$: Observable<{ id: string }>;
    deleteWorkshopFailure$: Observable<void>;
    getWorkshops: jest.Mock;
    createWorkshop: jest.Mock;
    patchWorkshopName: jest.Mock;
    deleteWorkshop: jest.Mock;
  };

  const initialWorkshops = [
    { id: '1', name: 'Fabrication Bay A' },
    { id: '2', name: 'Fabrication Bay B' },
    { id: '3', name: 'Assembly Floor' },
  ];

  beforeEach(async () => {
    workshopsSubject = new Subject<{ id: string; name: string }[]>();
    createWorkshopFailureSubject = new Subject<{ error: unknown; isConflict: boolean }>();
    patchWorkshopNameFailureSubject = new Subject<{ error: unknown; isConflict: boolean }>();
    createWorkshopSuccessSubject = new Subject<{ workshop: { id: string; name: string } }>();
    patchWorkshopNameSuccessSubject = new Subject<{ workshop: { id: string; name: string } }>();
    deleteWorkshopSuccessSubject = new Subject<{ id: string }>();
    deleteWorkshopFailureSubject = new Subject<void>();

    toastService = { success: jest.fn(), error: jest.fn() };

    settingsFacade = {
      workshops$: workshopsSubject.asObservable(),
      createWorkshopSuccess$: createWorkshopSuccessSubject.asObservable(),
      createWorkshopFailure$: createWorkshopFailureSubject.asObservable(),
      patchWorkshopNameSuccess$: patchWorkshopNameSuccessSubject.asObservable(),
      patchWorkshopNameFailure$: patchWorkshopNameFailureSubject.asObservable(),
      deleteWorkshopSuccess$: deleteWorkshopSuccessSubject.asObservable(),
      deleteWorkshopFailure$: deleteWorkshopFailureSubject.asObservable(),
      getWorkshops: jest.fn(),
      createWorkshop: jest.fn(),
      patchWorkshopName: jest.fn(),
      deleteWorkshop: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        ShopStructureComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              settings: {
                shopStructure: {
                  toast: {
                    created: 'Workshop created',
                    updated: 'Workshop updated',
                    deleted: 'Workshop deleted',
                    createFailed: 'Failed to create workshop',
                    updateFailed: 'Failed to update workshop',
                    deleteFailed: 'Failed to delete workshop',
                  },
                  dialog: { deleteMessage: 'Are you sure you want to delete "{{name}}"?' },
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: SettingsFacade, useValue: settingsFacade },
        { provide: MepToastService, useValue: toastService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ShopStructureComponent);
    component = fixture.componentInstance;
    workshopsSubject.next(initialWorkshops);
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('should create when initialized', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with three non-editing workshops when created', () => {
    const workshops = component.workshops();

    expect(workshops).toHaveLength(3);
    expect(workshops.every((item) => !item.isEditing && !item.isNew)).toBe(true);
  });

  it('should request settings when initialized', () => {
    expect(settingsFacade.getWorkshops).toHaveBeenCalledWith('settings.workshop-list');
  });

  it('should add a new editable workshop row when addWorkshop is called', () => {
    const focusSpy = jest.spyOn(component as any, 'focusEditorForWorkshop');

    component.addWorkshop();

    const workshops = component.workshops();
    const newWorkshop = workshops[workshops.length - 1];

    expect(workshops).toHaveLength(4);
    expect(newWorkshop).toEqual({ index: 4, name: '', draftName: '', isEditing: true, isNew: true });
    expect(focusSpy).toHaveBeenCalledWith(4);
  });

  it('should set existing workshop to editing mode when editWorkshop is called', () => {
    const focusSpy = jest.spyOn(component as any, 'focusEditorForWorkshop');

    component.editWorkshop(2);

    const edited = component.workshops().find((item) => item.index === 2);

    expect(edited).toMatchObject({ index: 2, isEditing: true, draftName: 'Fabrication Bay B' });
    expect(focusSpy).toHaveBeenCalledWith(2);
  });

  it('should truncate draft name to max length when updateDraftName is called', () => {
    const longName = 'A'.repeat(75);

    component.updateDraftName(1, longName);

    const workshop = component.workshops().find((item) => item.index === 1);

    expect(workshop?.draftName).toBe('A'.repeat(component.maxNameLength));
  });

  it('should call createWorkshop with trimmed name when confirming a new workshop', () => {
    component.workshops.set([{ index: 4, name: '', draftName: '  New Name  ', isEditing: true, isNew: true }]);

    component.confirmWorkshop(4);

    expect(settingsFacade.createWorkshop).toHaveBeenCalledWith({ name: 'New Name' }, 'settings.workshop-create');
    expect(component.workshops()).toEqual([
      { index: 4, name: '', draftName: '  New Name  ', isEditing: true, isNew: true },
    ]);
  });

  it('should not call any mutation when confirming a non-existing workshop index', () => {
    component.confirmWorkshop(999);

    expect(settingsFacade.createWorkshop).not.toHaveBeenCalled();
    expect(settingsFacade.patchWorkshopName).not.toHaveBeenCalled();
  });

  it('should not call any mutation when confirming a workshop with blank trimmed name', () => {
    component.workshops.set([{ index: 2, name: 'Fabrication Bay B', draftName: '   ', isEditing: true, isNew: false }]);

    component.confirmWorkshop(2);

    expect(settingsFacade.createWorkshop).not.toHaveBeenCalled();
    expect(settingsFacade.patchWorkshopName).not.toHaveBeenCalled();
  });

  it('should call patchWorkshopName with trimmed name when confirming an existing workshop edit', () => {
    component.workshops.set([
      {
        index: 2,
        workshopId: '2',
        name: 'Fabrication Bay B',
        draftName: '  Updated Name  ',
        isEditing: true,
        isNew: false,
      },
    ]);

    component.confirmWorkshop(2);

    expect(settingsFacade.patchWorkshopName).toHaveBeenCalledWith('2', 'Updated Name', 'settings.workshop-patch');
    expect(component.working()).toBe(true);
  });

  it('should not patch workshop name when workshop is editing but workshopId is missing', () => {
    component.workshops.set([
      { index: 2, name: 'Fabrication Bay B', draftName: 'Updated Name', isEditing: true, isNew: false },
    ]);

    component.confirmWorkshop(2);

    expect(settingsFacade.patchWorkshopName).not.toHaveBeenCalled();
  });

  it('should show conflict error and refocus editor when createWorkshopFailure emits 409 conflict', () => {
    const focusSpy = jest.spyOn(component as any, 'focusEditorForWorkshop');

    component.workshops.set([{ index: 4, name: '', draftName: 'New Name', isEditing: true, isNew: true }]);
    component.confirmWorkshop(4);

    createWorkshopFailureSubject.next({ error: { status: 409 }, isConflict: true });

    expect(component.working()).toBe(false);
    expect(component.conflictWorkshopIndex()).toBe(4);
    expect(component.hasConflictError(4)).toBe(true);
    expect(focusSpy).toHaveBeenCalledWith(4);
  });

  it('should clear existing conflict error when draft value changes', () => {
    component.workshops.set([{ index: 2, name: 'A', draftName: 'A', isEditing: true, isNew: false }]);
    component.conflictWorkshopIndex.set(2);

    component.updateDraftName(2, 'Updated Name');

    expect(component.conflictWorkshopIndex()).toBeNull();
  });

  it('should ignore conflict failure when there is no pending workshop', () => {
    const focusSpy = jest.spyOn(component as any, 'focusEditorForWorkshop');

    patchWorkshopNameFailureSubject.next({ error: { status: 409 }, isConflict: true });

    expect(component.conflictWorkshopIndex()).toBeNull();
    expect(component.working()).toBe(false);
    expect(focusSpy).not.toHaveBeenCalled();
  });

  it('should reflect created workshop only after workshops stream emits', () => {
    component.workshops.set([{ index: 4, name: '', draftName: 'Draft Name', isEditing: true, isNew: true }]);

    component.confirmWorkshop(4);
    expect(component.workshops()).toEqual([
      { index: 4, name: '', draftName: 'Draft Name', isEditing: true, isNew: true },
    ]);

    workshopsSubject.next([{ id: '10', name: 'Draft Name' }]);

    expect(component.workshops()).toEqual([
      {
        index: 1,
        workshopId: '10',
        name: 'Draft Name',
        draftName: 'Draft Name',
        isEditing: false,
        isNew: false,
      },
    ]);
  });

  it('should remove row when cancelWorkshopEdit is called for a new workshop', () => {
    component.workshops.set([
      { index: 1, name: 'Fabrication Bay A', draftName: 'Fabrication Bay A', isEditing: false, isNew: false },
      { index: 4, name: '', draftName: 'Draft', isEditing: true, isNew: true },
    ]);

    component.cancelWorkshopEdit(4);

    expect(component.workshops()).toEqual([
      { index: 1, name: 'Fabrication Bay A', draftName: 'Fabrication Bay A', isEditing: false, isNew: false },
    ]);
  });

  it('should restore original value when cancelWorkshopEdit is called for an existing workshop', () => {
    component.workshops.set([
      { index: 2, name: 'Fabrication Bay B', draftName: 'Temporary', isEditing: true, isNew: false },
    ]);

    component.cancelWorkshopEdit(2);

    expect(component.workshops()).toEqual([
      { index: 2, name: 'Fabrication Bay B', draftName: 'Fabrication Bay B', isEditing: false, isNew: false },
    ]);
  });

  it('should clear conflict and pending workshop state when canceling matching workshop edit', () => {
    component.workshops.set([
      {
        index: 2,
        workshopId: '2',
        name: 'Fabrication Bay B',
        draftName: 'Updated Name',
        isEditing: true,
        isNew: false,
      },
    ]);
    component.confirmWorkshop(2);
    component.conflictWorkshopIndex.set(2);

    component.cancelWorkshopEdit(2);

    expect(component.conflictWorkshopIndex()).toBeNull();
    patchWorkshopNameFailureSubject.next({ error: { status: 409 }, isConflict: true });
    expect(component.hasConflictError(2)).toBe(false);
  });

  it('should return true when draft has non-whitespace characters', () => {
    const valid = component.isDraftValid({ index: 1, name: 'A', draftName: 'Valid', isEditing: true, isNew: false });

    expect(valid).toBe(true);
  });

  it('should return false when draft is only whitespace', () => {
    const valid = component.isDraftValid({ index: 1, name: 'A', draftName: '   ', isEditing: true, isNew: false });

    expect(valid).toBe(false);
  });

  it('should call deleteWorkshop when deleteWorkshop is called and confirmed', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);

    component.deleteWorkshop(2);

    expect(settingsFacade.deleteWorkshop).toHaveBeenCalledWith('2', 'settings.workshop-delete');
    expect(component.workshops().map((item) => item.index)).toEqual([1, 2, 3]);
  });

  it('should not call deleteWorkshop when confirm returns false', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(false);

    component.deleteWorkshop(2);

    expect(settingsFacade.deleteWorkshop).not.toHaveBeenCalled();
    expect(component.workshops().map((item) => item.index)).toEqual([1, 2, 3]);
  });

  it('should reflect deleted workshop only after workshops stream emits', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);

    component.deleteWorkshop(2);
    expect(component.workshops().map((item) => item.index)).toEqual([1, 2, 3]);

    workshopsSubject.next([
      { id: '1', name: 'Fabrication Bay A' },
      { id: '3', name: 'Assembly Floor' },
    ]);

    expect(component.workshops().map((item) => item.index)).toEqual([1, 2]);
    expect(component.workshops().map((item) => item.workshopId)).toEqual(['1', '3']);
  });

  it('should not call confirm when workshop does not exist', () => {
    const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);

    component.deleteWorkshop(999);

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(component.workshops().map((item) => item.index)).toEqual([1, 2, 3]);
  });

  it('should not throw when focusEditorForWorkshop runs without matching input', () => {
    jest.useFakeTimers();

    expect(() => {
      (component as any).focusEditorForWorkshop(999);
      jest.runAllTimers();
    }).not.toThrow();
  });

  it('should focus and select matching editor when focusEditorForWorkshop runs', () => {
    jest.useFakeTimers();

    const focus = jest.fn();
    const select = jest.fn();

    (component as any).editorInputs = {
      toArray: () => [
        { nativeElement: { dataset: { index: '2' }, focus, select } },
        { nativeElement: { dataset: { index: '3' }, focus: jest.fn(), select: jest.fn() } },
      ],
    };

    (component as any).focusEditorForWorkshop(2);
    jest.runAllTimers();

    expect(focus).toHaveBeenCalled();
    expect(select).toHaveBeenCalled();
  });

  it('should confirm workshop when Enter is pressed and draft is valid', () => {
    component.workshops.set([{ index: 1, name: 'A', draftName: 'Valid Name', isEditing: true, isNew: false }]);
    fixture.detectChanges();

    const confirmSpy = jest.spyOn(component, 'confirmWorkshop');
    const input = fixture.nativeElement.querySelector('.shop-structure__name-input') as HTMLInputElement;

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(confirmSpy).toHaveBeenCalledWith(1);
  });

  it('should not confirm workshop when Enter is pressed and draft is invalid', () => {
    component.workshops.set([{ index: 1, name: 'A', draftName: '   ', isEditing: true, isNew: false }]);
    fixture.detectChanges();

    const confirmSpy = jest.spyOn(component, 'confirmWorkshop');
    const input = fixture.nativeElement.querySelector('.shop-structure__name-input') as HTMLInputElement;

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('should cancel workshop edit when Escape is pressed', () => {
    component.workshops.set([{ index: 1, name: 'A', draftName: 'Updated', isEditing: true, isNew: false }]);
    fixture.detectChanges();

    const cancelSpy = jest.spyOn(component, 'cancelWorkshopEdit');
    const input = fixture.nativeElement.querySelector('.shop-structure__name-input') as HTMLInputElement;

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(cancelSpy).toHaveBeenCalledWith(1);
  });

  it('should call addWorkshop when Add Workshop button is clicked', () => {
    const addSpy = jest.spyOn(component, 'addWorkshop');
    const addButton = fixture.nativeElement.querySelector('modus-wc-button') as HTMLElement;

    addButton.dispatchEvent(new Event('click'));

    expect(addSpy).toHaveBeenCalled();
  });

  it('should render conflict error label and error input class when workshop has conflict', () => {
    component.workshops.set([{ index: 1, name: 'A', draftName: 'A', isEditing: true, isNew: false }]);
    component.conflictWorkshopIndex.set(1);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('.shop-structure__name-input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('.shop-structure__error') as HTMLElement;
    const metaRow = fixture.nativeElement.querySelector('.shop-structure__meta-row') as HTMLElement;
    const counter = fixture.nativeElement.querySelector('.shop-structure__counter') as HTMLElement;

    expect(input.classList.contains('shop-structure__name-input--error')).toBe(true);
    expect(error).toBeTruthy();
    expect(error.getAttribute('role')).toBe('alert');
    expect(metaRow.contains(error)).toBe(true);
    expect(metaRow.contains(counter)).toBe(true);
  });

  it('should show success toast when createWorkshopSuccess emits', () => {
    createWorkshopSuccessSubject.next({ workshop: { id: '10', name: 'New Workshop' } });

    expect(toastService.success).toHaveBeenCalledWith('Workshop created', 'toastSuccess-workshopCreated');
    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should show error toast when createWorkshopFailure emits non-conflict error', () => {
    createWorkshopFailureSubject.next({ error: { status: 500 }, isConflict: false });

    expect(toastService.error).toHaveBeenCalledWith('Failed to create workshop', 'toastError-workshopCreateFailed');
    expect(toastService.success).not.toHaveBeenCalled();
  });

  it('should not show error toast when createWorkshopFailure emits conflict', () => {
    component.workshops.set([{ index: 4, name: '', draftName: 'New Name', isEditing: true, isNew: true }]);
    component.confirmWorkshop(4);

    createWorkshopFailureSubject.next({ error: { status: 409 }, isConflict: true });

    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should show success toast when patchWorkshopNameSuccess emits', () => {
    patchWorkshopNameSuccessSubject.next({ workshop: { id: '2', name: 'Updated Name' } });

    expect(toastService.success).toHaveBeenCalledWith('Workshop updated', 'toastSuccess-workshopUpdated');
    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should show error toast when patchWorkshopNameFailure emits non-conflict error', () => {
    patchWorkshopNameFailureSubject.next({ error: { status: 500 }, isConflict: false });

    expect(toastService.error).toHaveBeenCalledWith('Failed to update workshop', 'toastError-workshopUpdateFailed');
    expect(toastService.success).not.toHaveBeenCalled();
  });

  it('should not show error toast when patchWorkshopNameFailure emits conflict', () => {
    component.workshops.set([
      {
        index: 2,
        workshopId: '2',
        name: 'Fabrication Bay B',
        draftName: 'Updated Name',
        isEditing: true,
        isNew: false,
      },
    ]);
    component.confirmWorkshop(2);

    patchWorkshopNameFailureSubject.next({ error: { status: 409 }, isConflict: true });

    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should show success toast when deleteWorkshopSuccess emits', () => {
    deleteWorkshopSuccessSubject.next({ id: '2' });

    expect(toastService.success).toHaveBeenCalledWith('Workshop deleted', 'toastSuccess-workshopDeleted');
    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should show error toast when deleteWorkshopFailure emits', () => {
    deleteWorkshopFailureSubject.next();

    expect(toastService.error).toHaveBeenCalledWith('Failed to delete workshop', 'toastError-workshopDeleteFailed');
    expect(toastService.success).not.toHaveBeenCalled();
  });
});
