import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { RenameMenuOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

import { RenameDrawingMenuComponent } from './rename-drawing-menu.component';

describe('RenameDrawingComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [RenameDrawingMenuComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(RenameDrawingMenuComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('onSelectManualRename', () => {
    it('should emit selected Option event', () => {
      const fixture = TestBed.createComponent(RenameDrawingMenuComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.selectedOption, 'emit');

      const autoRenameMenuItem = fixture.debugElement.query(By.css('#autoRenameMenuItem'))
        .nativeElement as HTMLButtonElement;
      autoRenameMenuItem.click();

      expect(emitSpy).toHaveBeenCalledWith(RenameMenuOptions.AutoRename);
    });
  });

  describe('onSelectAutoRename', () => {
    it('should emit selected Option event', () => {
      const fixture = TestBed.createComponent(RenameDrawingMenuComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.selectedOption, 'emit');

      const manualRenameMenuItem = fixture.debugElement.query(By.css('#manualRenameMenuItem'))
        .nativeElement as HTMLButtonElement;
      manualRenameMenuItem.click();

      expect(emitSpy).toHaveBeenCalledWith(RenameMenuOptions.ManualRename);
    });
  });
});
