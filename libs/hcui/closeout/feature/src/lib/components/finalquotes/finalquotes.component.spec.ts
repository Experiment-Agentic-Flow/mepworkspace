import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { FinalquotesComponent } from './finalquotes.component';

describe('FinalquotesComponent', () => {
  let component: FinalquotesComponent;
  let fixture: ComponentFixture<FinalquotesComponent>;
  let closeoutFacade: CloseoutFacade;

  beforeEach(() => {
    closeoutFacade = MockService(CloseoutFacade);

    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [FinalquotesComponent],
      providers: [{ provide: CloseoutFacade, useValue: closeoutFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalquotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewRentalEquipment', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = jest.spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewFinalQuotes();
    expect(setSpy).toHaveBeenCalled();
  });

  it('should emit with onDataChange call', () => {
    jest.spyOn(component.quotesPricingChanged, 'emit');
    component.onDataChange({});
    expect(component.quotesPricingChanged.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {
    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });
});
