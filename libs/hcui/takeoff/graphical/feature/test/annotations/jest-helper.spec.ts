describe('keep jest happy', () => {
  it('it does not like spec files with no tests', () => {
    expect(new JestHelper()).toBeDefined();
  });
});

export default class JestHelper {
    static spyOnAllFunctions(service: any) {
      const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(service));
  
      methods.forEach((method) => {
        if (typeof service[method] === 'function') {
          jest.spyOn(service, method);
        }
      });
    }
  }