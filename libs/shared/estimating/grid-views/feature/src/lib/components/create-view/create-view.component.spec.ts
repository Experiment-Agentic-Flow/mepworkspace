import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CreateViewComponent } from './create-view.component';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

describe('CreateViewComponent', () => {
  let component: CreateViewComponent;
  let fixture: ComponentFixture<CreateViewComponent>;

  const gridViewsFacadeStub = MockService(GridViewsFacade, {
    views$: EMPTY,
    showCreateViewDialog: () => {},
    saveMepGridView: () => {},
  });

  const stateServiceStub = MockService(StateService, {
    setGridEdited: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CreateViewComponent,
        FormsModule,
        ReactiveFormsModule,
        SharedLegacyUiModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: GridViewsFacade, useValue: gridViewsFacadeStub },
        { provide: StateService, useValue: stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    createComponent();
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CreateViewComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should assign views from store', () => {
    const views: View[] = [{ id: 'test-id', name: 'test' }];
    const gridViewsFacadeStubInjected = TestBed.inject(GridViewsFacade);
    gridViewsFacadeStubInjected.views$ = of(views);

    createComponent();
    fixture.detectChanges();

    expect(component.views).toEqual(views);
  });

  it('should expose form controls from the form group', () => {
    expect(component.formControls).toBe(component.createViewForm.controls);
  });

  it('should showCreateViewDialog with false when cancel button is clicked', () => {
    const showCreateViewDialogSpy = jest.spyOn(gridViewsFacadeStub, 'showCreateViewDialog');
    component.onClose();
    expect(showCreateViewDialogSpy).toHaveBeenCalledWith(false);
  });

  it('should save view when save button is clicked', () => {
    const saveMepGridViewSpy = jest.spyOn(gridViewsFacadeStub, 'saveMepGridView');
    const showCreateViewDialogSpy = jest.spyOn(gridViewsFacadeStub, 'showCreateViewDialog');
    const setGridEditedSpy = jest.spyOn(stateServiceStub, 'setGridEdited');

    createComponent();

    component.createViewForm = new FormBuilder().group({
      name: ['test'],
    });

    component.gridState = {};

    const expectedView = { id: null, name: 'test', gridConfig: {}, inactiveColumnsInfo: undefined };

    component.onSaveView();
    expect(saveMepGridViewSpy).toHaveBeenCalledWith(expectedView);
    expect(showCreateViewDialogSpy).toHaveBeenCalledWith(false);
    expect(setGridEditedSpy).toHaveBeenCalledWith(false);
  });

  it('should not save view when form is invalid', () => {
    const saveMepGridViewSpy = jest.spyOn(gridViewsFacadeStub, 'saveMepGridView');
    const showCreateViewDialogSpy = jest.spyOn(gridViewsFacadeStub, 'showCreateViewDialog');
    const setGridEditedSpy = jest.spyOn(stateServiceStub, 'setGridEdited');

    createComponent();

    component.createViewForm = new FormBuilder().group({
      name: [''],
    });
    fixture.detectChanges();
    expect(component.createViewForm.invalid).toBeTruthy();

    component.onSaveView();
    expect(saveMepGridViewSpy).not.toHaveBeenCalled();
    expect(showCreateViewDialogSpy).not.toHaveBeenCalled();
    expect(setGridEditedSpy).not.toHaveBeenCalled();
  });
});
