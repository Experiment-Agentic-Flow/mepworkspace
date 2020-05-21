import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';

import { GroupSortPanelComponent } from './group-sort-panel.component';
import { GroupSortRowComponent } from '../group-sort-row/group-sort-row.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';

// Todo Later
xdescribe('GroupSortPanelComponent', () => {
  let component: GroupSortPanelComponent;
  let fixture: ComponentFixture<GroupSortPanelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule, MatIconModule, TwineCommonModule ],
      declarations: [ GroupSortPanelComponent, GroupSortRowComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupSortPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
