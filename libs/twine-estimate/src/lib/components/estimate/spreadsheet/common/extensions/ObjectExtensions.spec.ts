import './ObjectExtensions';

// Test suite/class
describe("ObjectExtensions.ts tests", () => {

  // Setup
  beforeEach(() => {
  });

  it("undefinedIfNull", () => {
    expect(Object.undefinedIfNull(null)).toBe(undefined);
    expect(Object.undefinedIfNull({ test: 5 })).toBeTruthy();
  });
  
  it("defaultIfUndefined", () => {
    expect(Object.defaultIfUndefined<number>(undefined, 5)).toBe(5);
    expect(Object.defaultIfUndefined<string>(undefined, "hello")).toBe("hello");
    expect(Object.defaultIfUndefined<boolean>(undefined, true)).toBe(true);

  });

  it("throwIfUndefined", () => {
    let exceptionThrown = false;
    try {
      Object.throwIfUndefined(undefined);

    } catch {
      exceptionThrown = true;
    }

    expect(exceptionThrown).toBe(true);


    exceptionThrown = false;
    try {
      Object.throwIfUndefined(5);

    } catch  {
      exceptionThrown = true;
    }

    expect(exceptionThrown).toBe(false);
  });

});
