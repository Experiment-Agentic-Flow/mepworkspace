import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideZoneChangeDetection } from '@angular/core';
import { ProjectWizardHomeComponent } from './project-wizard-home.component';

describe('ProjectWizardHomeComponent', () => {
  async function setup(skipIntegrations = false) {
    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardHomeComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': {} },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjectWizardHomeComponent);
    const component = fixture.componentInstance;
    const skipSpy = jest.fn<void, [boolean]>();
    const validitySpy = jest.fn<void, [boolean]>();
    component.skipIntegrationsChange.subscribe(skipSpy);
    component.validityChange.subscribe(validitySpy);

    fixture.componentRef.setInput('skipIntegrations', skipIntegrations);
    fixture.detectChanges();

    return { fixture, component, skipSpy, validitySpy };
  }

  it('starts with include selected and valid form', async () => {
    const { component, validitySpy } = await setup();

    expect(component.form.controls.preference.value).toBe('include');
    expect(component.isSelected('include')).toBe(true);
    expect(component.isSelected('skip')).toBe(false);
    expect(component.form.valid).toBe(true);
    expect(validitySpy.mock.calls.at(-1)?.[0] ?? true).toBe(true);
  });

  it('emits skip true when user selects skip option', async () => {
    const { component, skipSpy } = await setup();

    component.form.controls.preference.setValue('skip');

    expect(skipSpy).toHaveBeenLastCalledWith(true);
    expect(component.isSelected('skip')).toBe(true);
  });

  it('emits skip false when user returns to include', async () => {
    const { component, skipSpy } = await setup();

    component.form.controls.preference.setValue('skip');
    component.form.controls.preference.setValue('include');

    expect(skipSpy).toHaveBeenLastCalledWith(false);
    expect(component.isSelected('include')).toBe(true);
  });

  it('syncs preference when input changes', async () => {
    const { fixture, component } = await setup();

    fixture.componentRef.setInput('skipIntegrations', true);
    fixture.detectChanges();

    expect(component.form.controls.preference.value).toBe('skip');
    expect(component.isSelected('skip')).toBe(true);
  });

  it('emits validity updates on form changes', async () => {
    const { component, validitySpy } = await setup();

    component.form.controls.preference.setValue('skip');

    expect(validitySpy).toHaveBeenCalledWith(true);
    expect(validitySpy).toHaveBeenCalledTimes(2);
  });
});
