import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectEditorMenuComponent, ProjectEditorTab } from './project-editor-menu.component';

describe('ProjectEditorMenuComponent', () => {
  let component: ProjectEditorMenuComponent;
  let fixture: ComponentFixture<ProjectEditorMenuComponent>;

  const tabs: ProjectEditorTab[] = [
    { id: 'basics', labelKey: 'basics' },
    { id: 'tags', labelKey: 'tags' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectEditorMenuComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectEditorMenuComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectEditorMenuComponent);
    fixture.componentRef.setInput('tabs', tabs);
    fixture.componentRef.setInput('activeTab', 'basics');
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit tabChange when selecting a new tab', () => {
    const emitSpy = jest.spyOn(component.tabChange, 'emit');

    component.selectTab('tags');

    expect(emitSpy).toHaveBeenCalledWith('tags');
  });

  it('should not emit tabChange when selecting active tab', () => {
    const emitSpy = jest.spyOn(component.tabChange, 'emit');

    component.selectTab('basics');

    expect(emitSpy).not.toHaveBeenCalled();
  });
});
