import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SettingsToolbarComponent } from './settings-toolbar.component';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { SettingsLinks } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';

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

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selectedArea on selectActiveArea', () => {
    let emitSpy = spyOn(component.itemSelected, 'emit');
    let selectedLink = SettingsLinks.performance;

    component.selectLink(selectedLink);

    expect(emitSpy).toHaveBeenCalledWith(selectedLink);
  });
});
