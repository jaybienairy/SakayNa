import type { AppRole } from "@/lib/auth/roles";
import { hasAnyRole } from "@/lib/auth/roles";
import { failure, success, type ServiceResult } from "./service-result";

/** Pure authorization policy; database access remains in the current-user/repository layer. */
export function authorize(assignedRoles: readonly AppRole[], allowedRoles: readonly AppRole[]): ServiceResult<true> {
  return hasAnyRole(assignedRoles, allowedRoles)
    ? success(true)
    : failure("forbidden", "Your account does not have permission to perform this action.");
}
