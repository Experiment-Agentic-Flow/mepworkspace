import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemDetailsComponent } from './item-details.component';
import { DevExtremeModule } from 'devextreme-angular';
import { BusyDirective } from '@hcworkspace/utils-common';
import { ContentDataService } from '../../services/content-data.service';
import { of } from 'rxjs';

describe('ItemDetailsComponent', () => {
  let component: ItemDetailsComponent;
  let fixture: ComponentFixture<ItemDetailsComponent>;
  const contentDataServiceStub: ContentDataService = <any>{
    get noDataDetailsText$() {
      return;
    },
    get showItemDetails$() {
      return;
    },
    get showDetailsSpinner$() {
      return;
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ItemDetailsComponent, BusyDirective],
      providers: [{ provide: ContentDataService, useFactory: () => contentDataServiceStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set itemDetails Panel properties from contentDataService on init', () => {
    const service = TestBed.get(ContentDataService);

    spyOnProperty(service, 'noDataDetailsText$').and.returnValue(of('Please select an item'));
    spyOnProperty(service, 'showItemDetails$').and.returnValue(of(false));
    spyOnProperty(service, 'showDetailsSpinner$').and.returnValue(of(false));

    fixture = TestBed.createComponent(ItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.noDataDetailsText$).toBeDefined();
    expect(component.isItemDetailsVisible$).toBeDefined();
    expect(component.showDetailsSpinner$).toBeDefined();
  });
});
