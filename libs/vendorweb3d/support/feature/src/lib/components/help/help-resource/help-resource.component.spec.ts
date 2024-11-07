import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpResourceComponent } from './help-resource.component';
import { HELP_RESOURCE_MOCK, ResourceType } from '@hcworkspace/vendorweb3d/support/model';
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
    component.resource = HELP_RESOURCE_MOCK;
    fixture.detectChanges();
    expect(component.resource).toBe(HELP_RESOURCE_MOCK);
  });

  it('should handle resource click', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    const resourceType: ResourceType = 'pdf';
    component.handleResourceClick(resourceType);
    expect(consoleSpy).toHaveBeenCalledWith(resourceType, 'type');
  });
});
