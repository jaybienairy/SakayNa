import "server-only";

import { createClient } from "@/lib/supabase/server";

const pendingStatuses = ["submitted", "under_review", "awaiting_dispatch"];
const activeStatuses = ["assigned", "accepted", "en_route", "arrived", "transporting"];

export type DispatcherRequest = {
  id: string;
  reference: string;
  category: string;
  priority: "low" | "standard" | "high" | "critical";
  status: string;
  requestedFor: string;
  createdAt: string;
  latitude: number;
  longitude: number;
  barangay: string;
  address: string;
};

export type DispatcherDriver = {
  id: string;
  label: string;
  dutyStatus: string;
  latitude: number;
  longitude: number;
  recordedAt: string;
};

export type DispatcherVehicle = {
  id: string;
  label: string;
  status: string;
  latitude: number | null;
  longitude: number | null;
};

/** RLS-scoped operations snapshot. The live client refreshes this data when subscribed tables change. */
export async function getDispatcherDashboardData() {
  const supabase = await createClient();
  const [requestsResult, locationsResult, categoriesResult, driversResult, locationsDriverResult, vehiclesResult] = await Promise.all([
    supabase.from("emergency_requests").select("id, public_reference, category_id, priority, status, requested_for_name, created_at").in("status", [...pendingStatuses, ...activeStatuses]).order("created_at", { ascending: true }).limit(100),
    supabase.from("request_locations").select("request_id, address_line, barangay, latitude, longitude"),
    supabase.from("request_categories").select("id, label"),
    supabase.from("drivers").select("user_id, duty_status, is_verified").eq("is_verified", true),
    supabase.from("driver_current_locations").select("driver_id, latitude, longitude, recorded_at"),
    supabase.from("vehicles").select("id, display_name, plate_number, status, current_driver_id"),
  ]);

  const errors = [requestsResult.error, locationsResult.error, categoriesResult.error, driversResult.error, locationsDriverResult.error, vehiclesResult.error].filter(Boolean);
  if (errors.length) throw new Error("Unable to load dispatcher operations data.");

  const categoryById = new Map((categoriesResult.data ?? []).map((category) => [category.id, category.label]));
  const requestLocationById = new Map((locationsResult.data ?? []).map((location) => [location.request_id, location]));
  const driverLocationById = new Map((locationsDriverResult.data ?? []).map((location) => [location.driver_id, location]));
  const requests: DispatcherRequest[] = (requestsResult.data ?? []).flatMap((request) => {
    const location = requestLocationById.get(request.id);
    if (!location) return [];
    return [{ id: request.id, reference: request.public_reference, category: categoryById.get(request.category_id ?? -1) ?? "General transport", priority: request.priority, status: request.status, requestedFor: request.requested_for_name, createdAt: request.created_at, latitude: Number(location.latitude), longitude: Number(location.longitude), barangay: location.barangay, address: location.address_line }];
  });

  const drivers: DispatcherDriver[] = (driversResult.data ?? []).flatMap((driver) => {
    const location = driverLocationById.get(driver.user_id);
    if (!location) return [];
    return [{ id: driver.user_id, label: `Driver ${driver.user_id.slice(-4).toUpperCase()}`, dutyStatus: driver.duty_status, latitude: Number(location.latitude), longitude: Number(location.longitude), recordedAt: location.recorded_at }];
  });

  const vehicles: DispatcherVehicle[] = (vehiclesResult.data ?? []).map((vehicle) => {
    const location = vehicle.current_driver_id ? driverLocationById.get(vehicle.current_driver_id) : undefined;
    return { id: vehicle.id, label: `${vehicle.display_name} · ${vehicle.plate_number}`, status: vehicle.status, latitude: location ? Number(location.latitude) : null, longitude: location ? Number(location.longitude) : null };
  });

  return {
    requests,
    drivers,
    vehicles,
    stats: {
      pending: requests.filter((request) => pendingStatuses.includes(request.status)).length,
      active: requests.filter((request) => activeStatuses.includes(request.status)).length,
      availableDrivers: (driversResult.data ?? []).filter((driver) => driver.duty_status === "available").length,
      availableVehicles: vehicles.filter((vehicle) => vehicle.status === "available").length,
    },
  };
}
