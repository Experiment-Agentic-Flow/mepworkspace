import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewViewComponent } from './new-view.component';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

describe('NewViewComponent', () => {
  let component: NewViewComponent;
  let fixture: ComponentFixture<NewViewComponent>;

  const mepGridViewsFacadeStub = MockService(MepGridViewsFacade, {
    views$: EMPTY,
    toggleCreateViewDialog: () => {},
    saveMepGridView: () => {},
  });

  const stateServiceStub = MockService(StateService, {
    viewSettingsGroupKey$: EMPTY,
    setGridEdited: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        SharedLegacyUiModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
      ],
      declarations: [NewViewComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacadeStub },
        { provide: StateService, useValue: stateServiceStub },
      ],
    }).compileComponents();

    createComponent();
    fixture.detectChanges();
  });

  function createComponent() {
    fixture = TestBed.createComponent(NewViewComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should assign views from store', () => {
    const views: View[] = [{ id: 'test-id', name: 'test' }];
    const mepGridViewsFacadeStub = TestBed.inject(MepGridViewsFacade);
    mepGridViewsFacadeStub.views$ = of(views);

    createComponent();
    fixture.detectChanges();

    expect(component.views).toEqual(views);
  });

  it('should set viewSettingsGroupKey from stateService', () => {
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.viewSettingsGroupKey$ = of('test-key');

    createComponent();
    fixture.detectChanges();

    expect(component.viewSettingsGroupKey).toEqual('test-key');
  });

  it('should toggleCreateViewDialog with false when cancel button is clicked', () => {
    const toggleCreateViewDialogSpy = spyOn(mepGridViewsFacadeStub, 'toggleCreateViewDialog');
    component.onClose();
    expect(toggleCreateViewDialogSpy).toHaveBeenCalledWith(false);
  });

  it('should save view when save button is clicked', () => {
    const saveMepGridViewSpy = spyOn(mepGridViewsFacadeStub, 'saveMepGridView');
    const toggleCreateViewDialogSpy = spyOn(mepGridViewsFacadeStub, 'toggleCreateViewDialog');
    const setGridEditedSpy = spyOn(stateServiceStub, 'setGridEdited');

    createComponent();

    component.createViewForm = new FormBuilder().group({
      name: ['test'],
    });

    component.gridState = {};
    component.viewSettingsGroupKey = 'test-key';

    const expectedView = { id: null, name: 'test', gridConfig: {} };

    component.onSaveView();
    expect(saveMepGridViewSpy).toHaveBeenCalledWith(component.viewSettingsGroupKey, expectedView, true);
    expect(toggleCreateViewDialogSpy).toHaveBeenCalledWith(false);
    expect(setGridEditedSpy).toHaveBeenCalledWith(false);
  });

  it('should not save view when form is invalid', () => {
    const saveMepGridViewSpy = spyOn(mepGridViewsFacadeStub, 'saveMepGridView');
    const toggleCreateViewDialogSpy = spyOn(mepGridViewsFacadeStub, 'toggleCreateViewDialog');
    const setGridEditedSpy = spyOn(stateServiceStub, 'setGridEdited');

    createComponent();

    component.createViewForm = new FormBuilder().group({
      name: [''],
    });
    fixture.detectChanges();
    expect(component.createViewForm.invalid).toBeTruthy();

    component.onSaveView();

    expect(saveMepGridViewSpy).not.toHaveBeenCalled();
    expect(toggleCreateViewDialogSpy).not.toHaveBeenCalled();
    expect(setGridEditedSpy).not.toHaveBeenCalled();
  });
});
