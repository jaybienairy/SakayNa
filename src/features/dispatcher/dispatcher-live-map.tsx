"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

import type { DispatcherDriver, DispatcherRequest, DispatcherVehicle } from "./dispatcher-data";

const toledoCenter: [number, number] = [10.377, 123.638];

function PanTo({ request }: { request: DispatcherRequest | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (request) map.flyTo([request.latitude, request.longitude], 15, { duration: 0.7 });
  }, [map, request]);
  return null;
}

function icon(className: string, label: string) {
  return L.divIcon({ className: "", html: `<span class="${className}" aria-label="${label}"></span>`, iconSize: [24, 24], iconAnchor: [12, 12] });
}

const driverIcon = icon("dispatcher-map-marker dispatcher-map-marker-driver", "Driver");
const vehicleIcon = icon("dispatcher-map-marker dispatcher-map-marker-vehicle", "Vehicle");

export function DispatcherLiveMap({ requests, drivers, vehicles, selectedRequest, showDrivers, showVehicles, showPending, showActive, onSelectRequest }: { requests: DispatcherRequest[]; drivers: DispatcherDriver[]; vehicles: DispatcherVehicle[]; selectedRequest?: DispatcherRequest; showDrivers: boolean; showVehicles: boolean; showPending: boolean; showActive: boolean; onSelectRequest: (requestId: string) => void }) {
  return <MapContainer center={toledoCenter} zoom={13} scrollWheelZoom className="h-full min-h-[570px] w-full" aria-label="Live Toledo City operations map">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <PanTo request={selectedRequest} />
    {requests.filter((request) => (showPending && ["submitted", "under_review", "awaiting_dispatch"].includes(request.status)) || (showActive && ["assigned", "accepted", "en_route", "arrived", "transporting"].includes(request.status))).map((request) => <CircleMarker key={request.id} center={[request.latitude, request.longitude]} radius={selectedRequest?.id === request.id ? 12 : 9} pathOptions={{ color: "#ffffff", weight: 2, fillColor: request.priority === "critical" ? "#dc2626" : request.priority === "high" ? "#d97706" : request.priority === "low" ? "#475569" : "#047857", fillOpacity: 1 }} eventHandlers={{ click: () => onSelectRequest(request.id) }}><Popup><strong>{request.reference}</strong><br />{request.category}<br />{request.barangay}</Popup></CircleMarker>)}
    {showDrivers && drivers.map((driver) => <Marker key={driver.id} position={[driver.latitude, driver.longitude]} icon={driverIcon}><Popup><strong>{driver.label}</strong><br />{driver.dutyStatus.replace("_", " ")}</Popup></Marker>)}
    {showVehicles && vehicles.filter((vehicle) => vehicle.latitude !== null && vehicle.longitude !== null).map((vehicle) => <Marker key={vehicle.id} position={[vehicle.latitude!, vehicle.longitude!]} icon={vehicleIcon}><Popup><strong>{vehicle.label}</strong><br />{vehicle.status}</Popup></Marker>)}
  </MapContainer>;
}
