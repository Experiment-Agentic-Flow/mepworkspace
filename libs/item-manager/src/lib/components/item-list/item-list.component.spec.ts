import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemManagerListComponent } from './item-list.component';
import { of } from 'rxjs';
import { RouterModule } from '@angular/router';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { FormsModule } from "@angular/forms";
import { MepFeatureApi } from '@hcworkspace/mepfeature';

describe('ItemManagerListComponent', () => {
  let component: ItemManagerListComponent;
  let fixture: ComponentFixture<ItemManagerListComponent>;
  const regionServiceStub = <any> {
    region$: of()
  }
  const itemManagerFacadeStub = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    selectedItemFilter$: of({}),
    selectedItemFilters$: of([]),
    partList$: of([]),
    activeArea$: of({}),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
    loadItemList(listID) {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [WjGridModule, FormsModule, RouterModule.forRoot([])],
      declarations: [ItemManagerListComponent],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub}
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemManagerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  it('should create', () => {
    const fixture = TestBed.createComponent(ItemManagerListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });
});
