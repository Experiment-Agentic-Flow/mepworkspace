import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { FinalsubcontractorComponent } from './finalsubcontractor.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';

describe('FinalsubcontractorComponent', () => {
  let component: FinalsubcontractorComponent;
  let fixture: ComponentFixture<FinalsubcontractorComponent>;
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
      declarations: [FinalsubcontractorComponent],
      providers: [{ provide: CloseoutFacade, useValue: closeoutFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalsubcontractorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewSubcontractor', () => {
    const facadeStub = TestBed.inject(CloseoutFacade);
    const setSpy = jest.spyOn(facadeStub, 'setCloseoutNavModel');
    component.onViewSubcontractor();
    expect(setSpy).toHaveBeenCalled();
  });

  it('should emit with onDataChange call', () => {
    jest.spyOn(component.subContractorsChanged, 'emit');
    component.onDataChange({});
    expect(component.subContractorsChanged.emit).toHaveBeenCalled();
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
