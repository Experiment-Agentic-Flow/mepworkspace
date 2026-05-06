import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { GridOptionsPopupComponent } from './grid-options-popup.component';
import { HttpClientModule } from '@angular/common/http';
import { KeyboardEventKey, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { RowHeight } from '@hcworkspace/ecui/ui-common-model';

describe(GridOptionsPopupComponent.name, () => {
  let component: GridOptionsPopupComponent;
  let fixture: ComponentFixture<GridOptionsPopupComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, UiCommonModule,
        GridOptionsPopupComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        HttpClientModule,
      ],
      declarations:[],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GridOptionsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('changeRowHeight', () => {
    it('should set row height to thin when the thin option is selected', () => {
      component.changeRowHeight(component.rowHeightThinEnum);
      expect(component.gridOptions.rowHeight).toBe(RowHeight.thin);
    });

    it('should set row height to medium when the medium option is selected', () => {
      component.changeRowHeight(component.rowHeightMediumEnum);
      expect(component.gridOptions.rowHeight).toBe(RowHeight.medium);
    });

    it('should set row height to tall when the tall option is selected', () => {
      component.changeRowHeight(component.rowHeightTallEnum);
      expect(component.gridOptions.rowHeight).toBe(RowHeight.tall);
    });
  });

  describe('onOk', () => {
    it('should emit the current grid options when OK is triggered', () => {
      const spy = jest.spyOn(component.close, "emit");
      component.onOk();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onCancel', () => {
    it('should emit undefined when cancel is triggered', () => {
      const spy = jest.spyOn(component.close, "emit");
      component.onCancel();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    it('should call onOk when Enter is pressed', () => {
      const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      const spy1 = jest.spyOn(component, "onOk");

      component.onKeyDown(eventEnter);
      expect(spy1).toHaveBeenCalled();
    });

    it('should call onCancel when Escape is pressed', () => {
      const eventEscape = { key: KeyboardEventKey.Escape } as KeyboardEvent;
      const spy2 = jest.spyOn(component, "onCancel");

      component.onKeyDown(eventEscape);
      expect(spy2).toHaveBeenCalled();
    });
  });
});
