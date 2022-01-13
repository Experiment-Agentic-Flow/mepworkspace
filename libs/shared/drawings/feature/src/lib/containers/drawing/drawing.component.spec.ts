import { waitForAsync, TestBed } from '@angular/core/testing';
import { DrawingComponent } from './drawing.component';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';

describe('DrawingComponent', () => {
  @Component({ template: '' })
  class FakeComponent { }
  @Component({ selector: 'mep-drawings-list', template: '' })
  class DrawingListStubComponent {
    @Input() drawings: Drawing[];
    @Input() isNewGraphicalTakeoff: boolean;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },

      ],
      declarations: [
        DrawingComponent,
        DrawingListStubComponent,
      ],
      imports: [HttpClientTestingModule, TranslocoTestingModule]
    })
      .overrideComponent(DrawingComponent, { set: { changeDetection: ChangeDetectionStrategy.Default } })
      .compileComponents();
  }));

});
