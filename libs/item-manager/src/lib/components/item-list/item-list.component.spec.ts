import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemListComponent } from './item-list.component';
import { of } from 'rxjs';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';

describe('ItemListComponent', () => {
  let component: ItemListComponent;
  let fixture: ComponentFixture<ItemListComponent>;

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
      declarations: [ItemListComponent],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  it('should create', () => {
    const fixture = TestBed.createComponent(ItemListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });
});
