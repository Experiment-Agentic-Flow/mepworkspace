import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { SubquoteComponent } from './subquote.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SubContractor } from '@hcworkspace/hcui/closeout/data-access';
import { DxNumberBoxModule } from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { MockModule } from 'ng-mocks';

describe('SubquoteComponent', () => {
  let component: SubquoteComponent;
  let fixture: ComponentFixture<SubquoteComponent>;

  let foo: SubContractor;

  foo = {
    id: '',
    name: '',
    using: false,
    lumpSum: 0,
    deleted: false,
    active: false,
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [
          FormsModule, 
          DxNumberBoxModule, 
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
        
        ],

        declarations: [SubquoteComponent],
        }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(SubquoteComponent);
    component = fixture.componentInstance;
    component.subContractor = foo;
    component.currencySymbol$ = of('USD');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('useQuoteForSubContractor() should emit', () => {
    const emitSpy = spyOn(component.useQuote, 'emit');
    component.useQuoteForSubContractor(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('updateQuoteValue() should emit', () => {
    const emitSpy = spyOn(component.updateQuote, 'emit');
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
