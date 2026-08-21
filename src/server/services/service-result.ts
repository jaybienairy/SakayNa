export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: "forbidden" | "not_found" | "validation" | "conflict" | "unexpected"; message: string };

export function success<T>(data: T): ServiceResult<T> {
  return { ok: true, data };
}

export function failure<T>(
  code: Extract<ServiceResult<T>, { ok: false }>["code"],
  message: string,
): ServiceResult<T> {
  return { ok: false, code, message };
}
