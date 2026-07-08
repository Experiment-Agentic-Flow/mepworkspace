import { ComponentFixture, TestBed } from "@angular/core/testing";
import { StepperComponent } from "./stepper.component";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { StepperItem, StepperItemStatus } from "@hcworkspace/admin-assist-portal/shared/model";

describe("StepperComponent", () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      declarations: [StepperComponent],
      imports: [],
      providers: [],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create the component", () => {
    expect(component).toBeTruthy();
  });

  describe("progressOffset", () => {
    it("should calculate offset as half the step width", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Current },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act & Assert
      expect(component.progressOffset).toBeCloseTo(25, 4);
    });
  });

  describe("showChildren", () => {
    it("should return false when step has no children property", () => {
      // Arrange
      const step = { label: "Step 1", status: StepperItemStatus.Current } as StepperItem;

      // Act & Assert
      expect(component.showChildren(step)).toBeFalsy();
    });

    it("should return false when step has empty children array", () => {
      // Arrange
      const step = { label: "Step 1", status: StepperItemStatus.Current, children: [] } as StepperItem;

      // Act & Assert
      expect(component.showChildren(step)).toBeFalsy();
    });

    it("should return false when step has children but status is not Current or OnHold", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Completed,
        children: [{ status: StepperItemStatus.ToDo }]
      } as StepperItem;

      // Act & Assert
      expect(component.showChildren(step)).toBeFalsy();
    });

    it("should return true when step status is Current and has children", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Current,
        children: [{ status: StepperItemStatus.Completed }, { status: StepperItemStatus.Current }]
      } as StepperItem;

      // Act & Assert
      expect(component.showChildren(step)).toBeTruthy();
    });

    it("should return true when step status is OnHold and has children", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.OnHold,
        children: [{ status: StepperItemStatus.Completed }, { status: StepperItemStatus.OnHold }]
      } as StepperItem;

      // Act & Assert
      expect(component.showChildren(step)).toBeTruthy();
    });
  });

  describe("calculateProgressWidth", () => {
    it("should return width to current step when current step exists", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Current },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act & Assert
      expect(component.calculateProgressWidth()).toBeCloseTo(25, 4);
    });

    it("should return 0 when there are no completed or current steps", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.ToDo },
        { label: "Step 2", status: StepperItemStatus.ToDo },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act & Assert
      expect(component.calculateProgressWidth()).toBe(0);
    });

    it("should return 0 when last completed step is at the start of the progress bar", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Pending },
        { label: "Step 3", status: StepperItemStatus.Pending }
      ] as StepperItem[];

      // Act & Assert
      expect(component.calculateProgressWidth()).toBeCloseTo(0, 4);
    });

    it("should return width to last completed step when no current step", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Completed },
        { label: "Step 3", status: StepperItemStatus.Pending }
      ] as StepperItem[];

      // Act & Assert
      expect(component.calculateProgressWidth()).toBeCloseTo(25, 4);
    });

    it("should return full usable width when all steps are completed", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Completed },
        { label: "Step 3", status: StepperItemStatus.Completed }
      ] as StepperItem[];

      // Act & Assert
      expect(component.calculateProgressWidth()).toBeCloseTo(50, 4);
    });
  });

  describe("getPendingLineSegment", () => {
    it("should return null when no pending step exists", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Current },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act & Assert
      expect(component.getPendingLineSegment()).toBeNull();
    });

    it("should return segment starting from progressOffset when pending step has no prior completed or current step", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Pending },
        { label: "Step 2", status: StepperItemStatus.ToDo },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act
      const result = component.getPendingLineSegment();

      // Assert
      expect(result).not.toBeNull();
      expect(result!.left).toBeCloseTo(25, 4);
      expect(result!.width).toBeCloseTo(0, 4);
    });

    it("should return segment from last completed step to pending step", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Pending },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act
      const result = component.getPendingLineSegment();

      // Assert
      expect(result).not.toBeNull();
      expect(result!.left).toBeCloseTo(25, 4);
      expect(result!.width).toBeCloseTo(25, 4);
    });

    it("should return segment from current step when current step precedes pending step", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Current },
        { label: "Step 3", status: StepperItemStatus.Pending }
      ] as StepperItem[];

      // Act
      const result = component.getPendingLineSegment();

      // Assert
      expect(result).not.toBeNull();
      expect(result!.left).toBeCloseTo(50, 4);
      expect(result!.width).toBeCloseTo(25, 4);
    });
  });

  describe("getOnHoldLineSegment", () => {
    it("should return null when no onhold step exists", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Current },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act & Assert
      expect(component.getOnHoldLineSegment()).toBeNull();
    });

    it("should return segment from last completed step to onhold step", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.OnHold },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act
      const result = component.getOnHoldLineSegment();

      // Assert
      expect(result).not.toBeNull();
      expect(result!.left).toBeCloseTo(25, 4);
      expect(result!.width).toBeCloseTo(25, 4);
    });

    it("should return segment from current step when current step precedes onhold step", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Current },
        { label: "Step 2", status: StepperItemStatus.OnHold },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act
      const result = component.getOnHoldLineSegment();

      // Assert
      expect(result).not.toBeNull();
      expect(result!.left).toBeCloseTo(25, 4);
      expect(result!.width).toBeCloseTo(25, 4);
    });
  });

  describe("calculateChildProgressHeight", () => {
    it("should return 0 when step has no children", () => {
      // Arrange
      const step = { label: "Step 1", status: StepperItemStatus.Current } as StepperItem;

      // Act & Assert
      expect(component.calculateChildProgressHeight(step)).toBe(0);
    });

    it("should return 0 when step has empty children array", () => {
      // Arrange
      const step = { label: "Step 1", status: StepperItemStatus.Current, children: [] } as StepperItem;

      // Act & Assert
      expect(component.calculateChildProgressHeight(step)).toBe(0);
    });

    it("should return 0 when children have no current or completed step", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Current,
        children: [
          { status: StepperItemStatus.ToDo },
          { status: StepperItemStatus.ToDo }
        ]
      } as StepperItem;

      // Act & Assert
      expect(component.calculateChildProgressHeight(step)).toBe(0);
    });

    it("should return center position of current child", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Current,
        children: [
          { status: StepperItemStatus.Completed },
          { status: StepperItemStatus.Current }
        ]
      } as StepperItem;

      // Act & Assert
      expect(component.calculateChildProgressHeight(step)).toBeCloseTo(41.5, 4); // 14.5 + 1 * 27
    });

    it("should return center position of last completed child when no current child exists", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.OnHold,
        children: [
          { status: StepperItemStatus.Completed },
          { status: StepperItemStatus.ToDo }
        ]
      } as StepperItem;

      // Act & Assert
      expect(component.calculateChildProgressHeight(step)).toBeCloseTo(14.5, 4); // 14.5 + 0 * 27
    });
  });

  describe("getChildPendingLineSegment", () => {
    it("should return null when step has no children property", () => {
      const step = { label: "Step 1", status: StepperItemStatus.Current } as StepperItem;

      expect(component.getChildPendingLineSegment(step)).toBeNull();
    });

    it("should return null when step has no pending child", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Current,
        children: [
          { status: StepperItemStatus.Completed },
          { status: StepperItemStatus.Current }
        ]
      } as StepperItem;

      // Act & Assert
      expect(component.getChildPendingLineSegment(step)).toBeNull();
    });

    it("should return segment starting from 0 when pending child has no prior step", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Current,
        children: [
          { status: StepperItemStatus.Pending },
          { status: StepperItemStatus.ToDo }
        ]
      } as StepperItem;

      // Act
      const result = component.getChildPendingLineSegment(step);

      // Assert
      expect(result).not.toBeNull();
      expect(result!.top).toBe(0);
      expect(result!.height).toBeCloseTo(14.5, 4);
    });

    it("should return segment from completed child to pending child", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Current,
        children: [
          { status: StepperItemStatus.Completed },
          { status: StepperItemStatus.Pending }
        ]
      } as StepperItem;

      // Act
      const result = component.getChildPendingLineSegment(step);

      // Assert
      expect(result).not.toBeNull();
      expect(result!.top).toBeCloseTo(14.5, 4);
      expect(result!.height).toBeCloseTo(27, 4);
    });

    it("should return segment from current child when current child precedes pending child", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.Current,
        children: [
          { status: StepperItemStatus.Completed },
          { status: StepperItemStatus.Current },
          { status: StepperItemStatus.Pending }
        ]
      } as StepperItem;

      // Act
      const result = component.getChildPendingLineSegment(step);

      // Assert
      expect(result).not.toBeNull();
      expect(result!.top).toBeCloseTo(41.5, 4); // 14.5 + 1 * 27
      expect(result!.height).toBeCloseTo(27, 4);
    });

    it("should use stepperItems as default when no items argument is provided", () => {
      // Arrange
      component.stepperItems = [
        { label: "Step 1", status: StepperItemStatus.Completed },
        { label: "Step 2", status: StepperItemStatus.Current },
        { label: "Step 3", status: StepperItemStatus.ToDo }
      ] as StepperItem[];

      // Act
      const result = (component as any).lastCompletedIndex(2);

      // Assert
      expect(result).toBe(0);
    });
  });

  describe("getChildOnHoldLineSegment", () => {
    it("should return null when step has no children property", () => {
      const step = { label: "Step 1", status: StepperItemStatus.OnHold } as StepperItem;

      expect(component.getChildOnHoldLineSegment(step)).toBeNull();
    });

    it("should return null when step has no onhold child", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.OnHold,
        children: [
          { status: StepperItemStatus.Completed },
          { status: StepperItemStatus.ToDo }
        ]
      } as StepperItem;

      // Act & Assert
      expect(component.getChildOnHoldLineSegment(step)).toBeNull();
    });

    it("should return segment from completed child to onhold child", () => {
      // Arrange
      const step = {
        label: "Step 1",
        status: StepperItemStatus.OnHold,
        children: [
          { status: StepperItemStatus.Completed },
          { status: StepperItemStatus.OnHold }
        ]
      } as StepperItem;

      // Act
      const result = component.getChildOnHoldLineSegment(step);

      // Assert
      expect(result).not.toBeNull();
      expect(result!.top).toBeCloseTo(14.5, 4);
      expect(result!.height).toBeCloseTo(27, 4);
    });
  });
});