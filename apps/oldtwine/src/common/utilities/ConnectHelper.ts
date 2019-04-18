// TODO: Use TWINE roles?
export class ConnectHelper {
    static readonly adminKey = "ADMIN";
    static readonly userKey = "USER";
}

export const connectRoles = [
    { value: ConnectHelper.adminKey, name: "Admin" },
    { value: ConnectHelper.userKey, name: "User" }
];
