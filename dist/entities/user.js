"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["SYSTEM"] = "system";
    UserRole["ADMIN"] = "admin";
    UserRole["USER"] = "user";
    UserRole["LOCK"] = "lock";
    UserRole["MANAGER"] = "manager";
    UserRole["CUSTOMER"] = "customer";
    /** The account's external accountant: billing reads and the monthly declaration. */
    UserRole["ACCOUNTANT"] = "accountant";
})(UserRole || (exports.UserRole = UserRole = {}));
//# sourceMappingURL=user.js.map