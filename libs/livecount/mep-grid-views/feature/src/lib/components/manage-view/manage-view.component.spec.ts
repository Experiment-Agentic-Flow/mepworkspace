import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageViewComponent } from './manage-view.component';
import { DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { NewViewComponent } from '../new-view/new-view.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('ManageViewComponent', () => {
  let component: ManageViewComponent;
  let fixture: ComponentFixture<ManageViewComponent>;

  const mepGridViewsFacadeStub = MockService(MepGridViewsFacade, {
    isPopupVisible$: EMPTY,
    toggleCreateViewDialog: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), DxPopupModule],
      declarations: [ManageViewComponent, MockComponent(NewViewComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
