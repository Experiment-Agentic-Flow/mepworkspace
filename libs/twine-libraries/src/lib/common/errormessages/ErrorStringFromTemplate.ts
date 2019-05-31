export class ErrorStringFromTemplate {

    // just fooling around, will remove this later, Ed is waiting for a checkin from me
    static get(id: string, args: object | Array<string> = {}): string {

        let element = document.getElementById(id);
        let message = "???"

        if (element) {
            if (!element.hidden) {
                // TODO log this?
            }

            message = element.innerText;
            if (Array.isArray(args)) {
                let argsArray = args as Array<string>;
                for (let ix = 0; ix < argsArray.length; ++ix) {
                    let argValue = args[ix];
                    message = message.replace("[[" + ix + "]]", argValue.toString());
                }
            }
            else {
                for (let propertyName in args) {
                    let argValue = args[propertyName];
                    message = message.replace("[[" + propertyName + "]]", argValue.toString());
                }
            }
        }

        return message;
    }
}
