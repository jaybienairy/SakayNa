"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

import type { DispatcherDriver, DispatcherRequest, DispatcherVehicle } from "./dispatcher-data";

const toledoCenter: [number, number] = [10.377, 123.638];
const activeStatuses = ["assigned", "accepted", "en_route", "arrived", "transporting"];

function PanTo({ request }: { request: DispatcherRequest | undefined }) {
  const map = useMap();
  useEffect(() => { if (request) map.flyTo([request.latitude, request.longitude], 15, { duration: 0.7 }); }, [map, request]);
  return null;
}

function icon(className: string, label: string) { return L.divIcon({ className: "", html: `<span class="${className}" aria-label="${label}"></span>`, iconSize: [24, 24], iconAnchor: [12, 12] }); }
const driverIcon = icon("dispatcher-map-marker dispatcher-map-marker-driver", "Driver");
const vehicleIcon = icon("dispatcher-map-marker dispatcher-map-marker-vehicle", "Vehicle");
const priorityColor = { critical: "#dc2626", high: "#d97706", standard: "#0E6B45", low: "#475569" } as const;

export function DispatcherLiveMap({ requests, drivers, vehicles, selectedRequest, onSelectRequest }: { requests: DispatcherRequest[]; drivers: DispatcherDriver[]; vehicles: DispatcherVehicle[]; selectedRequest?: DispatcherRequest; onSelectRequest: (requestId: string) => void }) {
  return <MapContainer center={toledoCenter} zoom={13} scrollWheelZoom className="h-full min-h-[480px] w-full" aria-label="Live Toledo City operations map">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <PanTo request={selectedRequest} />
    {requests.map((request) => <RequestMarker key={request.id} request={request} selected={selectedRequest?.id === request.id} onSelect={onSelectRequest} />)}
    {drivers.filter((driver) => driver.latitude !== null && driver.longitude !== null).map((driver) => <Marker key={driver.id} position={[driver.latitude!, driver.longitude!]} icon={driverIcon}><Popup><strong>{driver.label}</strong><br />{driver.dutyStatus.replace("_", " ")}</Popup></Marker>)}
    {vehicles.filter((vehicle) => vehicle.latitude !== null && vehicle.longitude !== null).map((vehicle) => <Marker key={vehicle.id} position={[vehicle.latitude!, vehicle.longitude!]} icon={vehicleIcon}><Popup><strong>{vehicle.label}</strong><br />{vehicle.status}</Popup></Marker>)}
  </MapContainer>;
}

function RequestMarker({ request, selected, onSelect }: { request: DispatcherRequest; selected: boolean; onSelect: (id: string) => void }) {
  const color = priorityColor[request.priority];
  const isActive = activeStatuses.includes(request.status);
  return <>
    <CircleMarker center={[request.latitude, request.longitude]} radius={selected ? 18 : 14} pathOptions={{ className: `dispatcher-request-ring dispatcher-request-ring-${request.priority}`, color, weight: selected ? 3 : 2, fillOpacity: 0 }} eventHandlers={{ click: () => onSelect(request.id) }} />
    <CircleMarker center={[request.latitude, request.longitude]} radius={selected ? 9 : 7} pathOptions={{ color: "#ffffff", weight: 2, fillColor: color, fillOpacity: 1 }} eventHandlers={{ click: () => onSelect(request.id) }}><Popup><strong>{request.reference}</strong><br />{request.category}<br />{request.barangay}<br /><em>{isActive ? "Active response" : "Awaiting dispatch"}</em></Popup></CircleMarker>
  </>;
}
