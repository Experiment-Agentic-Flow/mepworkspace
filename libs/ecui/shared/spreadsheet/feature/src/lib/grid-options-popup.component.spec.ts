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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should changeRowHeight', () => {
    component.changeRowHeight(component.rowHeightThinEnum);
    expect(component.gridOptions.rowHeight).toBe(RowHeight.thin);
    component.changeRowHeight(component.rowHeightMediumEnum);
    expect(component.gridOptions.rowHeight).toBe(RowHeight.medium);
    component.changeRowHeight(component.rowHeightTallEnum);
    expect(component.gridOptions.rowHeight).toBe(RowHeight.tall);
  });

  it('should onOk', () => {
    const spy = jest.spyOn(component.close, "emit");
    component.onOk();
    expect(spy).toHaveBeenCalled();
  });

  it('should onCancel', () => {
    const spy = jest.spyOn(component.close, "emit");
    component.onCancel();
    expect(spy).toHaveBeenCalled();
  });

  it('should onKeyDown', () => {
    const eventEscape = { key: KeyboardEventKey.Escape } as KeyboardEvent;
    const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;
    const spy1 = jest.spyOn(component, "onOk");
    const spy2 = jest.spyOn(component, "onCancel");

    component.onKeyDown(eventEnter);
    expect(spy1).toHaveBeenCalled();

    component.onKeyDown(eventEscape);
    expect(spy2).toHaveBeenCalled();
  });

});