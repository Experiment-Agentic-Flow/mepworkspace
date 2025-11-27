import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffReplaceAssemblyComponent } from './takeoff-replace-assembly.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('TakeoffReplaceAssemblyComponent', () => {
  let component: TakeoffReplaceAssemblyComponent;
  let fixture: ComponentFixture<TakeoffReplaceAssemblyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TakeoffReplaceAssemblyComponent, TranslocoTestingModule.forRoot({ langs: {} })],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show dialog on init', () => {
    expect(component.showReplaceAssemblyDialog).toBe(true);
  });

  it('should emit close event when onClose is called', () => {
    jest.spyOn(component.close, 'emit');
    component.onClose();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should close dialog when onClose is called', () => {
    component.onClose();
    expect(component.showReplaceAssemblyDialog).toBe(false);
  });

  it('should close dialog when onReplaceAssembly is called', () => {
    component.onReplaceAssembly();
    expect(component.showReplaceAssemblyDialog).toBe(false);
  });
});
