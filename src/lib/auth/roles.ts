export const appRoles = ["resident", "driver", "dispatcher", "administrator"] as const;

export type AppRole = (typeof appRoles)[number];

export const roleLabels: Record<AppRole, string> = {
  resident: "Resident",
  driver: "Driver",
  dispatcher: "Dispatcher",
  administrator: "Administrator",
};

export function isAppRole(value: string): value is AppRole {
  return appRoles.includes(value as AppRole);
}

export function hasAnyRole(userRoles: readonly AppRole[], allowedRoles: readonly AppRole[]) {
  return userRoles.some((role) => allowedRoles.includes(role));
}

export function isOperationsStaff(userRoles: readonly AppRole[]) {
  return hasAnyRole(userRoles, ["dispatcher", "administrator"]);
}
