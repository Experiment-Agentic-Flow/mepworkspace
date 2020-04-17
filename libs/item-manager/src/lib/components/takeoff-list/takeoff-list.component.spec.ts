import { async, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { TakeoffListComponent } from './takeoff-list.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';

describe('TakeoffListComponent', () => {

  const itemManagerFacadeStub = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffListComponent],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });
});
