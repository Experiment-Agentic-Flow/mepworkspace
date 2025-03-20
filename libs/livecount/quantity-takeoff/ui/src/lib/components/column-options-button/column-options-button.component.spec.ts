import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnOptionsButtonComponent } from './column-options-button.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('ColumnOptionsButtonComponent', () => {
  let component: ColumnOptionsButtonComponent;
  let fixture: ComponentFixture<ColumnOptionsButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnOptionsButtonComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show Column Options Popup on button click', () => {
    expect(component.showColumnOptionsModal).toBeFalsy();

    component.showColumnOptionsPopup();
    expect(component.showColumnOptionsModal).toBeTruthy();
  });

  it('should close the column options modal on cancel', () => {
    expect(component.showColumnOptionsModal).toBeFalsy();
    component.showColumnOptionsModal = true;
    let panelCloseSpy = jest.spyOn(component.columnOptionsPanelClosed, 'emit');

    component.onColumnOptionsPanelClose();
    expect(component.showColumnOptionsModal).toBeFalsy();
    expect(panelCloseSpy).toHaveBeenCalled();
  });

  it('on Apply Changes, should emit the changes done', () => {
    let applyChangesSpy = jest.spyOn(component.columnOptionsApplyChanges, 'emit');
    component.onColumnOptionsApplyChanges({visibleList: ['itemType']});

    expect(applyChangesSpy).toHaveBeenCalledWith({ visibleList: ['itemType'] });
    expect(component.showColumnOptionsModal).toBeFalsy();
  });
});
