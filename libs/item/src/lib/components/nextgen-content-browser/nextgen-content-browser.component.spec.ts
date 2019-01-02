import { CatalogFolder, ConsumerSchedule } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NextgenContentBrowserComponent } from './nextgen-content-browser.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('NextgenContentBrowserComponent', () => {
  let component: NextgenContentBrowserComponent;
  let fixture: ComponentFixture<NextgenContentBrowserComponent>;

  beforeEach(async(() => {


    const consumerSchedule = new Array<ConsumerSchedule>();
 
    const consumerSchedule1: ConsumerSchedule = {
      id: '1',
      name: '1',
      path:  'string' 
    }
    consumerSchedule.push(consumerSchedule1);

    const catalogFolder = new Array<CatalogFolder>();
    const catFol: CatalogFolder = {
      id: "3",
      text: 'string',
      items: catalogFolder,
      schedules:  consumerSchedule
    };
    catalogFolder.push(catFol);

    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      declarations: [ NextgenContentBrowserComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NextgenContentBrowserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
