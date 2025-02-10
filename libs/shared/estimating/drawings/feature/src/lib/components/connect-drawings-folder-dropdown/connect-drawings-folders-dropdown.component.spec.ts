import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDropDownBoxComponent, DxTextBoxComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingFolderOptionsComponent } from '../drawings-folder-options/drawings-folder-options.component';
import { ConnectDrawingsDropdownFoldersComponent } from './connect-drawings-folders-dropdown.component';

describe('ConnectDrawingsDropdownComponent', () => {
  let component: ConnectDrawingsDropdownFoldersComponent;
  let fixture: ComponentFixture<ConnectDrawingsDropdownFoldersComponent>;
  let stateService: StateService;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);
    stateService = MockService(StateService, {
      getFilesAndFolders: () => {},
    });
    spyOnAllFunctions(stateService);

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
        { provide: StateService, useValue: stateService },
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

      expect(stateService.getFilesAndFolders).toHaveBeenCalled();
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
