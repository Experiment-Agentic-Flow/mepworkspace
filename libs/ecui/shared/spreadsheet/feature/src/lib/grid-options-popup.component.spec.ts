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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        UiCommonModule,
        GridOptionsPopupComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
      ],
      declarations: [],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(GridOptionsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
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
      const spy = jest.spyOn(component.close, 'emit');
      const expectedOptions = component.gridOptions;
      component.onOk();
      expect(spy).toHaveBeenCalledWith(expectedOptions);
    });
  });

  describe('onCancel', () => {
    it('should emit undefined when cancel is triggered', () => {
      const spy = jest.spyOn(component.close, 'emit');
      component.onCancel();
      expect(spy).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onKeyDown', () => {
    it('should emit current grid options when Enter is pressed', () => {
      const spy = jest.spyOn(component.close, 'emit');
      const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      const expectedOptions = component.gridOptions;
      component.onKeyDown(eventEnter);
      expect(spy).toHaveBeenCalledWith(expectedOptions);
    });

    it('should emit undefined when Escape is pressed', () => {
      const spy = jest.spyOn(component.close, 'emit');
      const eventEscape = { key: KeyboardEventKey.Escape } as KeyboardEvent;
      component.onKeyDown(eventEscape);
      expect(spy).toHaveBeenCalledWith(undefined);
    });
  });
});
