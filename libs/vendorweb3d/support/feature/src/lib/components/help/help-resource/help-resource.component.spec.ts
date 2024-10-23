import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpResourceComponent } from './help-resource.component';
import { HelpResource, ResourceType } from '@hcworkspace/vendorweb3d/support/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('HelpResourceComponent', () => {
  let component: HelpResourceComponent;
  let fixture: ComponentFixture<HelpResourceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpResourceComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpResourceComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept resource input', () => {
    const resource: HelpResource = {
      type: 'video',
      title: 'Test Resource',
      linkIcon: 'http://example.com',
      linkLabel: 'Test Resource',
    };
    component.resource = resource;
    fixture.detectChanges();
    expect(component.resource).toBe(resource);
  });

  it('should handle resource click', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    const resourceType: ResourceType = 'pdf';
    component.handleResourceClick(resourceType);
    expect(consoleSpy).toHaveBeenCalledWith(resourceType, 'type');
  });
});
