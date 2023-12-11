import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { SettingsSection } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SettingsToolbarComponent } from './settings-toolbar.component';

describe('SettingsToolbarComponent', () => {
  let component: SettingsToolbarComponent;
  let fixture: ComponentFixture<SettingsToolbarComponent>;

  beforeEach(async () => {
    history.pushState({ tabName: '' }, '');
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        DevextremeTestDoublesModule,
      ],
      declarations: [SettingsToolbarComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  const toolbarData: SettingsSection[] = [
    {
      name: 'canvasSettings.userSettings',
      links: [
        { template: 'takeoff', name: 'takeoff' },
        { template: 'scales', name: 'scales' },
      ],
    },
    {
      name: 'canvasSettings.companySettings',
      links: [
        { template: 'takeoff', name: 'takeoff' },
        { template: 'scales', name: 'scales' },
        { template: 'styles', name: 'styles' },
      ],
    },
  ];

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selectedArea on selectActiveArea', () => {
    const emitSpy = spyOn(component.selectedSettingEmitter, 'emit');
    let selectedLink = 'performance';

    component.selectLink(selectedLink);

    expect(emitSpy).toHaveBeenCalledWith(selectedLink);
  });

  it('should populate the menu with all the sections', () => {
    component.sections = toolbarData;

    fixture.detectChanges();
    const sections = fixture.nativeElement.querySelectorAll('.nav-submenu');

    expect(sections.length).toBe(2);
    expect(sections[0].innerText).toEqual('en.settings.canvasSettings.userSettings');
    expect(sections[1].innerText).toEqual('en.settings.canvasSettings.companySettings');
  });

  it('should populate the menu with all the links', () => {
    component.sections = toolbarData;

    fixture.detectChanges();
    const links = fixture.nativeElement.querySelectorAll('.navigation-link');

    expect(links.length).toBe(5);
    expect(links[0].innerText).toEqual('en.settings.' + 'takeoff');
    expect(links[1].innerText).toEqual('en.settings.' + 'scales');
    expect(links[2].innerText).toEqual('en.settings.' + 'takeoff');
    expect(links[3].innerText).toEqual('en.settings.' + 'scales');
    expect(links[4].innerText).toEqual('en.settings.' + 'styles');
  });

  it('the menu should be empty when there is no data', () => {
    const sections = fixture.nativeElement.querySelectorAll('.nav-submenu');
    const links = fixture.nativeElement.querySelectorAll('.navigation-link');

    expect(links.length).toBe(0);
    expect(sections.length).toBe(0);
  });

  it('the selected link from the menu should have a different style', () => {
    component.sections = toolbarData;
    component.selectedSetting = 'styles';

    fixture.detectChanges();
    const selectedLinks = fixture.debugElement.queryAll(By.css('.navigation-link-selected'));
    const links = fixture.debugElement.queryAll(By.css('.navigation-link'));

    expect(selectedLinks.length).toBe(1);
    expect(links.length).toBe(4);
  });
});
