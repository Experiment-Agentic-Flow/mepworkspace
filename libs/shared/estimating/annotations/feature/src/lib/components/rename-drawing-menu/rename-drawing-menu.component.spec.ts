import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { RenameDrawingMenuComponent } from './rename-drawing-menu.component';

describe('RenameDrawingComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [RenameDrawingMenuComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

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

      const emitSpy = spyOn(component.selectedOption, 'emit');

      component.onSelectManualRename();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectAutoRename', () => {
    it('should emit selected Option event', () => {
      const fixture = TestBed.createComponent(RenameDrawingMenuComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emitSpy = spyOn(component.selectedOption, 'emit');

      component.onSelectAutoRename();

      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
