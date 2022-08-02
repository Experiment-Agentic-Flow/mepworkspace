import { nameof } from "./nameof";

describe("nameof", () => {
  it("test", () => {
    expect(nameof<any>("test")).toBeDefined();
  });
});
