import { createToolbarOptions, MEPToolbarOptions } from "./toolbar-options";

describe('MEPToolbarOptions', () => {
  it('should provide default toolbar options', () => {
    const options = createToolbarOptions();

    expect(options.visible).toEqual(false);
    expect(options.items).toEqual([]);
    expect(options.toolbarHeight).toEqual('55px');   
  });

  it('should maintain configured toolbar options over their defaults', () => {
    const options = createToolbarOptions({
      visible: true,
      items: [{template:'12346'}],
      toolbarHeight: "100px"   
    });

    expect(options.visible).toEqual(true);
    expect(options.items).toEqual([{template:'12346'}]);
    expect(options.toolbarHeight).toEqual('100px');
 });
});