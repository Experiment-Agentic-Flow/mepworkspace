import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectWizardHomeComponent } from './project-wizard-home.component';

describe('ProjectWizardHomeComponent', () => {
  let component: ProjectWizardHomeComponent;
  let fixture: ComponentFixture<ProjectWizardHomeComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardHomeComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection()],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectWizardHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit skipIntegrationsChange when preference changes', () => {
    const emitSpy = jest.spyOn(component.skipIntegrationsChange, 'emit');

    component.form.controls.preference.setValue('skip');

    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should reflect skipIntegrations input in selection', () => {
    fixture.componentRef.setInput('skipIntegrations', true);
    fixture.detectChanges();

    expect(component.isSelected('skip')).toBe(true);
  });

  it('should not emit advance when preference is null', () => {
    const advanceSpy = jest.spyOn(component.advance, 'emit');

    component.form.controls.preference.setValue(null);

    expect(advanceSpy).not.toHaveBeenCalled();
  });

  it('should emit advance when preference is set to include', () => {
    const advanceSpy = jest.spyOn(component.advance, 'emit');

    component.form.controls.preference.setValue('include');

    expect(advanceSpy).toHaveBeenCalled();
  });

  it('should reset non-null preference when isActive becomes true', fakeAsync(() => {
    component.form.controls.preference.setValue('include', { emitEvent: false });

    fixture.componentRef.setInput('isActive', true);
    fixture.detectChanges();
    flushMicrotasks();
    flushMicrotasks();

    expect(component.form.controls.preference.value).toBeNull();
  }));

  it('should handle resetSelection when preference is already null on isActive', fakeAsync(() => {
    expect(component.form.controls.preference.value).toBeNull();

    fixture.componentRef.setInput('isActive', true);
    fixture.detectChanges();
    flushMicrotasks();
    flushMicrotasks();

    expect(component.form.controls.preference.value).toBeNull();
  }));

  it('should skip reset when isResetting is already true', fakeAsync(() => {
    (component as any).isResetting = true;
    const resetSpy = jest.spyOn(component as any, 'resetSelection');

    fixture.componentRef.setInput('isActive', true);
    fixture.detectChanges();
    flushMicrotasks();
    flushMicrotasks();

    expect(resetSpy).not.toHaveBeenCalled();
  }));

  it('should not update preference when value already matches skipIntegrations', fakeAsync(() => {
    component.form.controls.preference.setValue('skip', { emitEvent: false });
    const setValueSpy = jest.spyOn(component.form.controls.preference, 'setValue');

    fixture.componentRef.setInput('skipIntegrations', true);
    fixture.detectChanges();
    flushMicrotasks();
    flushMicrotasks();

    expect(component.form.controls.preference.value).toBe('skip');
    expect(setValueSpy).not.toHaveBeenCalled();
  }));

  it('should return false from isSelected when preference does not match', () => {
    component.form.controls.preference.setValue('include', { emitEvent: false });

    expect(component.isSelected('skip')).toBe(false);
  });
});
