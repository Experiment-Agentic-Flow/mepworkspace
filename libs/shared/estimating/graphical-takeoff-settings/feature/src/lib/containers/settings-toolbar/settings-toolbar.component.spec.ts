import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SettingsToolbarComponent } from './settings-toolbar.component';
import { SettingsLinks, SettingsSection } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';

describe('SettingsManagementComponent', () => {
  let component: SettingsToolbarComponent;
  let fixture: ComponentFixture<SettingsToolbarComponent>;

  beforeEach(async () => {
    history.pushState({ tabName: '' }, '');
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        DevextremeTestDoublesModule,
      ],
      declarations: [SettingsToolbarComponent],
      providers: [],
    }).compileComponents();
  });

  const toolbarData: SettingsSection[] = [
    {
      name: 'canvasSettings.userSettings',
      links: [
        { template: 'takeoff', name: SettingsLinks.takeoff },
        { template: 'scales', name: SettingsLinks.scales },
      ],
    },
    {
      name: 'canvasSettings.companySettings',
      links: [
        { template: 'takeoff', name: SettingsLinks.takeoff },
        { template: 'scales', name: SettingsLinks.scales },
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
    const emitSpy = spyOn(component.itemSelected, 'emit');
    let selectedLink = SettingsLinks.performance;

    component.selectLink(selectedLink);

    expect(emitSpy).toHaveBeenCalledWith(selectedLink);
  });

  it('should populate the menu with all the sections', () => {
    component.toolbarData = toolbarData;

    fixture.detectChanges();
    const sections = fixture.nativeElement.querySelectorAll('.nav-submenu');

    expect(sections.length).toBe(2);
    expect(sections[0].innerText).toEqual('en.settings.canvasSettings.userSettings');
    expect(sections[1].innerText).toEqual('en.settings.canvasSettings.companySettings');
  });

  it('should populate the menu with all the links', () => {
    component.toolbarData = toolbarData;

    fixture.detectChanges();
    const links = fixture.nativeElement.querySelectorAll('.nav-link');

    expect(links.length).toBe(4);
    expect(links[0].innerText).toEqual('en.settings.' + SettingsLinks.takeoff);
    expect(links[1].innerText).toEqual('en.settings.' + SettingsLinks.scales);
    expect(links[2].innerText).toEqual('en.settings.' + SettingsLinks.takeoff);
    expect(links[3].innerText).toEqual('en.settings.' + SettingsLinks.scales);
  });

  it('the menu should be empty', () => {
    const sections = fixture.nativeElement.querySelectorAll('.nav-submenu');
    const links = fixture.nativeElement.querySelectorAll('.nav-link');

    expect(links.length).toBe(0);
    expect(sections.length).toBe(0);
  });
});
