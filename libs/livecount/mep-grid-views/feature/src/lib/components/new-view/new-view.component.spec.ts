import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewViewComponent } from './new-view.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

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

    fixture = TestBed.createComponent(NewViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
