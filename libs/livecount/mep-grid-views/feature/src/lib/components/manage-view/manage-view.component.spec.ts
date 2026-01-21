import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManageViewComponent } from './manage-view.component';
import { DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { CreateViewComponent } from '../create-view/create-view.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

describe('ManageViewComponent', () => {
  let component: ManageViewComponent;
  let fixture: ComponentFixture<ManageViewComponent>;

  const mepGridViewsFacadeStub = MockService(MepGridViewsFacade, {
    isPopupVisible$: EMPTY,
    showCreateViewDialog: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, DxPopupModule
      ],
      declarations: [ManageViewComponent, MockComponent(CreateViewComponent)],
      providers: [
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call showCreateViewDialog with false when cancel button is clicked', () => {
    const showCreateViewDialogSpy = jest.spyOn(
      mepGridViewsFacadeStub,
      'showCreateViewDialog'
    );
    component.onSaveViewCanceled();
    expect(showCreateViewDialogSpy).toHaveBeenCalledWith(false);
  });
});
