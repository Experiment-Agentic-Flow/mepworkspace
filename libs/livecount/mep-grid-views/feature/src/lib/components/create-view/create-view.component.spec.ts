import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateViewComponent } from './create-view.component';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

describe('CreateViewComponent', () => {
  let component: CreateViewComponent;
  let fixture: ComponentFixture<CreateViewComponent>;

  const mepGridViewsFacadeStub = MockService(MepGridViewsFacade, {
    views$: EMPTY,
    showCreateViewDialog: () => {},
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
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
      ],
      declarations: [CreateViewComponent],
      providers: [
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacadeStub },
        { provide: StateService, useValue: stateServiceStub },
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

  it('should showCreateViewDialog with false when cancel button is clicked', () => {
    const showCreateViewDialogSpy = jest.spyOn(mepGridViewsFacadeStub, 'showCreateViewDialog');
    component.onClose();
    expect(showCreateViewDialogSpy).toHaveBeenCalledWith(false);
  });

  it('should save view when save button is clicked', () => {
    const saveMepGridViewSpy = jest.spyOn(mepGridViewsFacadeStub, 'saveMepGridView');
    const showCreateViewDialogSpy = jest.spyOn(mepGridViewsFacadeStub, 'showCreateViewDialog');
    const setGridEditedSpy = jest.spyOn(stateServiceStub, 'setGridEdited');

    createComponent();

    component.createViewForm = new FormBuilder().group({
      name: ['test'],
    });

    component.gridState = {};
    component.viewSettingsGroupKey = 'test-key';

    const expectedView = { id: null, name: 'test', gridConfig: {}, inactiveColumnsInfo: undefined };

    component.onSaveView();
    expect(saveMepGridViewSpy).toHaveBeenCalledWith(component.viewSettingsGroupKey, expectedView);
    expect(showCreateViewDialogSpy).toHaveBeenCalledWith(false);
    expect(setGridEditedSpy).toHaveBeenCalledWith(false);
  });

  it('should not save view when form is invalid', () => {
    const saveMepGridViewSpy = jest.spyOn(mepGridViewsFacadeStub, 'saveMepGridView');
    const showCreateViewDialogSpy = jest.spyOn(mepGridViewsFacadeStub, 'showCreateViewDialog');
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
