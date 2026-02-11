import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectWizardTagsComponent } from './project-wizard-tags.component';
import { Project } from '@hcworkspace/fabui/projects/models';
import { provideZoneChangeDetection } from '@angular/core';

const BASE_PROJECT: Partial<Project> = Object.freeze({});

describe('ProjectWizardTagsComponent', () => {
  async function setup(initialProject: Partial<Project> = BASE_PROJECT) {
    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardTagsComponent,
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

    const fixture = TestBed.createComponent(ProjectWizardTagsComponent);
    const component = fixture.componentInstance;

    const valueSpy = jest.fn<void, [Partial<Project>]>();
    const validitySpy = jest.fn<void, [boolean]>();
    component.valueChange.subscribe(valueSpy);
    component.validityChange.subscribe(validitySpy);

    fixture.componentRef.setInput('project', initialProject);
    fixture.detectChanges();

    return { fixture, component, valueSpy, validitySpy };
  }

  it('emits initial tags and marks step valid', async () => {
    const { component, valueSpy, validitySpy } = await setup();

    expect(component.tags()).toEqual([]);
    expect(valueSpy).toHaveBeenCalledWith({ tags: [] });
    expect(validitySpy).toHaveBeenLastCalledWith(true);
  });

  it('hydrates tags from incoming project data', async () => {
    const { fixture, component, valueSpy } = await setup();

    fixture.componentRef.setInput('project', { tags: ['Alpha', 'Bravo'] });
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Alpha', 'Bravo']);
    expect(valueSpy).toHaveBeenLastCalledWith({ tags: ['Alpha', 'Bravo'] });
  });

  it('adds tags with unique normalised values and emits updates', async () => {
    const { fixture, component, valueSpy } = await setup();

    component.form.controls.tag.setValue('Alpha');
    component.addTag();
    fixture.detectChanges();

    component.form.controls.tag.setValue('alpha');
    component.addTag();
    fixture.detectChanges();

    component.form.controls.tag.setValue('Bravo');
    component.addTag();
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Alpha', 'Bravo']);
    expect(valueSpy).toHaveBeenLastCalledWith({ tags: ['Alpha', 'Bravo'] });
  });

  it('removes tags and emits updated payload', async () => {
    const { fixture, component, valueSpy } = await setup({ tags: ['Alpha', 'Bravo'] });

    component.removeTag('Alpha');
    fixture.detectChanges();

    expect(component.tags()).toEqual(['Bravo']);
    expect(valueSpy).toHaveBeenLastCalledWith({ tags: ['Bravo'] });
  });
});
