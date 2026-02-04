import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDropDownBoxComponent, DxTextBoxComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { DrawingFolderOptionsComponent } from '../drawings-folder-options/drawings-folder-options.component';
import { ConnectDrawingsDropdownFoldersComponent } from './connect-drawings-folders-dropdown.component';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

describe('ConnectDrawingsDropdownComponent', () => {
  let component: ConnectDrawingsDropdownFoldersComponent;
  let fixture: ComponentFixture<ConnectDrawingsDropdownFoldersComponent>;
  let projectsApi: ProjectsApi;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);
    projectsApi = MockService(ProjectsApi, {
      getFilesAndFolders: () => {},
    });
    spyOnAllFunctions(projectsApi);

    jest.spyOn(console, 'log');

    drawingsFacade.currentDrawingsSelection$ = of({
      type: DrawingsSelectionOptions.folder,
      id: 'folder-id-1',
      name: 'folder1',
    });

    await TestBed.configureTestingModule({
      declarations: [
        ConnectDrawingsDropdownFoldersComponent,
        MockComponent(DrawingFolderOptionsComponent),
        MockComponent(DxDropDownBoxComponent),
        MockComponent(DxTextBoxComponent),
      ],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: ProjectsApi, useValue: projectsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ConnectDrawingsDropdownFoldersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('ngOnInit', () => {
    it('should start fetching files and folders from server', () => {
      createComponent();

      expect(projectsApi.getFilesAndFolders).toHaveBeenCalled();
    });
  });

  describe('closeDropdown', () => {
    it('should close dropdown', () => {
      createComponent();
      component.dropDownBox = {
        instance: {
          close: jest.fn().mockName('close'),
        },
      } as any;

      component.closeDropdown();

      expect(component.dropDownBox.instance.close).toHaveBeenCalled();
    });
  });
});
