import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { KeyboardEventKey } from '../../common/keyboard';
import { ChipLiteDeleteComponent } from './chip-lite-delete.component';

describe('ChipLiteDeleteComponent', () => {
  let component: ChipLiteDeleteComponent;
  let fixture: ComponentFixture<ChipLiteDeleteComponent>;
  let deleteSpy: jest.SpyInstance;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [ChipLiteDeleteComponent,
        FormsModule, RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ChipLiteDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    deleteSpy = jest.spyOn(component.delete, 'emit');
  });

  describe('default input values', () => {
    it('should initialize with default input values when no inputs are provided', () => {
      expect(component.isReadOnly).toBe(true);
      expect(component.customized).toBe(false);
      expect(component.isSvgIcon).toBe(true);
      expect(component.focused).toBe(false);
    });
  });

  describe('delete event emission', () => {
    it('should emit delete event with no arguments when executeDelete is called', () => {
      component.executeDelete();
      expect(deleteSpy).toHaveBeenCalledTimes(1);
      expect(deleteSpy).toHaveBeenCalledWith();
    });

    it('should emit delete event with no arguments when isReadOnly is false and executeDelete is called', () => {
      component.isReadOnly = false;
      component.executeDelete();
      expect(deleteSpy).toHaveBeenCalledTimes(1);
      expect(deleteSpy).toHaveBeenCalledWith();
    });
  });

  describe('keyboard event handling', () => {
    it('should emit delete event with no arguments when Enter key is pressed', () => {
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(deleteSpy).toHaveBeenCalledTimes(1);
      expect(deleteSpy).toHaveBeenCalledWith();
    });

    it('should emit delete event with no arguments when Space key is pressed', () => {
      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(deleteSpy).toHaveBeenCalledTimes(1);
      expect(deleteSpy).toHaveBeenCalledWith();
    });

    it('should not emit delete event when Tab key is pressed', () => {
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(deleteSpy).not.toHaveBeenCalled();
    });

    it('should not emit delete event when Escape key is pressed', () => {
      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

});
