import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { FavoriteListsFolderTreeComponent } from './favorite-lists-folder-tree.component';
import { FavoriteListsFacade, FavoritesFolder } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

describe('FavoriteListsFolderTreeComponent', () => {
  let component: FavoriteListsFolderTreeComponent;
  let fixture: ComponentFixture<FavoriteListsFolderTreeComponent>;
  let favoriteListsFacade: FavoriteListsFacade;

  beforeEach(() => {

    favoriteListsFacade = MockService(FavoriteListsFacade);
    spyOnAllFunctions(favoriteListsFacade);
    favoriteListsFacade.folders$ = new Subject<FavoritesFolder[]>();
    favoriteListsFacade.selectedRootFolderId$ = new Subject<string>();

    TestBed.configureTestingModule({
      declarations: [
        FavoriteListsFolderTreeComponent,
      ],
      imports: [TranslocoTestingModule],
      providers: [
        {
          provide: FavoriteListsFacade,
          useValue: favoriteListsFacade,
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(FavoriteListsFolderTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }
});
