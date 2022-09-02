export class ErrorStringFromTemplate {
  // just fooling around, will remove this later, Ed is waiting for a checkin from me
  static get(id: string, args: object | Array<string> = {}): string {
    const element = document.getElementById(id);
    let message = '???';

    if (element) {
      if (!element.hidden) {
        // TODO log this?
      }

      message = element.innerText;
      if (Array.isArray(args)) {
        const argsArray = args as Array<string>;
        for (let ix = 0; ix < argsArray.length; ++ix) {
          const argValue = args[ix];
          message = message.replace('[[' + ix + ']]', argValue.toString());
        }
      } else {
        for (const propertyName in args) {
          if (args.hasOwnProperty(propertyName)) {
            const argValue = args[propertyName];
            message = message.replace('[[' + propertyName + ']]', argValue.toString());
          }
        }
      }
    }

    return message;
  }
}
