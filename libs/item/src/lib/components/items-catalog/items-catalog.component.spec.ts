import { ScheduleFittings, Fitting } from './../../../../../persist/src/lib/item/models/scheduleFittings-model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsCatalogComponent } from './items-catalog.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ItemsCatalogComponent', () => {
  let component: ItemsCatalogComponent;
  let fixture: ComponentFixture<ItemsCatalogComponent>;

  beforeEach(async(() => {


    const fitting = new Array<Fitting>();
    const fitting1: Fitting = {
      fittingEntryId: '1',
      fittingIDNumber: '1',
      longDescription:  'string',
      imageBase64: 'string' 
    }
    fitting.push(fitting1);

    const scheduleFittings = new Array<ScheduleFittings>();
    const schedFit: ScheduleFittings = {
      id: "3",
      name: 'string',
      path: 'string',
      fittings: fitting
    };
    scheduleFittings.push(schedFit);


    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      declarations: [ ItemsCatalogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemsCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
