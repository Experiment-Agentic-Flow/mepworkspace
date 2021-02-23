export class MailHelper {
    async getLastEmail() {
        const globalAny: any = global;
        return await new Promise((resolve) => {
            globalAny.mailListener.on('mail', function (mail) {
                resolve(mail);
            });
        });
    }
}