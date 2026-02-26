import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SubquoteComponent } from './subquote.component';
import { SubContractor } from '@hcworkspace/hcui/closeout/data-access';
import { DxNumberBoxModule } from 'devextreme-angular';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { MockModule } from 'ng-mocks';

describe('SubquoteComponent', () => {
  let component: SubquoteComponent;
  let fixture: ComponentFixture<SubquoteComponent>;
  const subContractor: SubContractor = {
    id: '',
    name: '',
    using: false,
    lumpSum: 0,
    deleted: false,
    active: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        MockModule(DxNumberBoxModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],

      declarations: [SubquoteComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SubquoteComponent);
    component = fixture.componentInstance;
    component.subContractor = subContractor;
    component.currencySymbol$ = of('USD');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('useQuoteForSubContractor() should emit', () => {
    const emitSpy = jest.spyOn(component.useQuote, 'emit');
    component.useQuoteForSubContractor(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('updateQuoteValue() should emit', () => {
    const emitSpy = jest.spyOn(component.updateQuote, 'emit');
    component.updateQuoteValue(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onFocusInAction() should select all input text', () => {
    // Arrange
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    // Act
    component.onFocusInAction({ element: mockParentEl });

    // Assert
    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });
});
