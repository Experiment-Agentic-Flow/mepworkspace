import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Router } from '@angular/router';
import { Directive, Input } from '@angular/core';
import { ScheduleItemsComponent } from './containers/scheduleitems/scheduleitems.component';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}

describe('ScheduleItemsComponent', () => {
  let component: ScheduleItemsComponent;
  let fixture: ComponentFixture<ScheduleItemsComponent>;

  const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };

  beforeEach(async(() => {
    const activatedRoute: ActivatedRoute = <any>{};

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [
        ScheduleItemsComponent
      ],
      providers: [
        { provide: ActivatedRoute, useFactory: () => activatedRoute }
      ]
    })
      .compileComponents();
    }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ScheduleItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});