import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationSettingsComponent } from './annotation-settings.component';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { AnnotationSettingsInfo } from '../../../models/annotation-settings';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab/annotation-settings-tab.component';

describe('AnnotationSettingsComponent', () => {
  let component: AnnotationSettingsComponent;
  let fixture: ComponentFixture<AnnotationSettingsComponent>;

  const mockToolbeltFacade = {
    showWindow: jest.fn()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnnotationSettingsComponent, AnnotationSettingsTabComponent],
      imports: [SysQueSharedUiModule, FormsModule],
      providers: [
        { provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(AnnotationSettingsComponent);
    component = fixture.componentInstance;
    component.data = new AnnotationSettingsInfo();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
