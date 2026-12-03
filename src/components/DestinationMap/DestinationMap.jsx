import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./DestinationMap.css";

const DESTINATION_COORDINATES = {
  1: { lat: -16.4955, lng: -68.1258, zone: "Mirador Killi Killi, Centro" },
  2: { lat: -16.5547, lng: -68.6736, zone: "Ingavi, Altiplano" },
  3: { lat: -16.5683, lng: -68.0944, zone: "Mallasa, Zona Sur" },
  4: { lat: -16.5016, lng: -68.1460, zone: "Centro / El Alto" },
  5: { lat: -16.4955, lng: -68.1258, zone: "Villa Pabón, La Paz" },
  6: { lat: -16.4975, lng: -68.1389, zone: "Linares y Sagárnaga, Centro" },
  7: { lat: -16.5644, lng: -68.0592, zone: "Pedregal, Zona Sur" },
  8: { lat: -16.4958, lng: -68.1336, zone: "Calle Comercio y Socabaya" },
};

function getCoordinates(place) {
  if (!place) {
    return { lat: -16.5000, lng: -68.1500, zone: "La Paz, Bolivia" };
  }
  if (place.id && DESTINATION_COORDINATES[Number(place.id)]) {
    return DESTINATION_COORDINATES[Number(place.id)];
  }
  const name = (place.title || place.name || "").toLowerCase();
  if (name.includes("letrero") || name.includes("killi")) return DESTINATION_COORDINATES[1];
  if (name.includes("tiwanaku")) return DESTINATION_COORDINATES[2];
  if (name.includes("luna")) return DESTINATION_COORDINATES[3];
  if (name.includes("telef")) return DESTINATION_COORDINATES[4];
  if (name.includes("brujas")) return DESTINATION_COORDINATES[6];
  if (name.includes("muela")) return DESTINATION_COORDINATES[7];
  if (name.includes("museo")) return DESTINATION_COORDINATES[8];

  return {
    lat: place.latitude || -16.5000,
    lng: place.longitude || -68.1500,
    zone: place.location || "La Paz, Bolivia",
  };
}

export default function DestinationMap({ place }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const [mapMode, setMapMode] = useState("standard");

  const coords = getCoordinates(place);
  const title = place?.title || place?.name || "Destino TourLocal";
  const location = place?.location || "La Paz, Bolivia";

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [coords.lat, coords.lng],
      zoom: 15,
      zoomControl: true,
    });

    const standardLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }
    );

    standardLayer.addTo(map);
    tileLayerRef.current = standardLayer;

    const customPin = L.divIcon({
      className: "destination-map__custom-pin",
      html: `<div class="destination-map__pin-badge">📍 ${title}</div><div class="destination-map__pin-dot"></div>`,
      iconSize: [160, 42],
      iconAnchor: [80, 40],
      popupAnchor: [0, -36],
    });

    const marker = L.marker([coords.lat, coords.lng], { icon: customPin }).addTo(map);
    marker
      .bindPopup(
        `<strong>${title}</strong><br/><span>${location}</span><br/><small>${coords.lat.toFixed(4)}°, ${coords.lng.toFixed(4)}°</small>`
      )
      .openPopup();

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
    };
  }, [coords.lat, coords.lng, title, location]);

  const handleToggleLayer = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const nextMode = mapMode === "standard" ? "satellite" : "standard";
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const nextLayer =
      nextMode === "satellite"
        ? L.tileLayer(
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            {
              attribution: "&copy; Esri",
              maxZoom: 19,
            }
          )
        : L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap",
            maxZoom: 19,
          });

    nextLayer.addTo(map);
    tileLayerRef.current = nextLayer;
    setMapMode(nextMode);
  };

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([coords.lat, coords.lng], 15, {
        animate: true,
      });
    }
  };

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`;

  return (
    <section className="destination-map" aria-label="Ubicación y Mapa">
      <div className="destination-map__header">
        <h3 className="destination-map__title">Ubicación y Mapa</h3>
        <span className="destination-map__badge">Leaflet</span>
      </div>

      <div className="destination-map__wrapper">
        <div ref={mapContainerRef} className="destination-map__canvas" />

        <div className="destination-map__controls">
          <button
            type="button"
            className="destination-map__ctrl-btn"
            onClick={handleToggleLayer}
            title={mapMode === "standard" ? "Vista satelital" : "Vista estándar"}
          >
            {mapMode === "standard" ? "🛰️ Satélite" : "🗺️ Mapa"}
          </button>
          <button
            type="button"
            className="destination-map__ctrl-btn"
            onClick={handleRecenter}
            title="Centrar ubicación"
          >
            🎯 Centrar
          </button>
        </div>
      </div>

      <div className="destination-map__meta">
        <p className="destination-map__location">📍 {location}</p>
        <p className="destination-map__zone">
          Zona: {coords.zone} ({coords.lat.toFixed(4)}°, {coords.lng.toFixed(4)}°)
        </p>
      </div>

      <div className="destination-map__actions">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="destination-map__btn destination-map__btn--outline"
        >
          Abrir en Maps
        </a>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="destination-map__btn destination-map__btn--primary"
        >
          Cómo llegar
        </a>
      </div>
    </section>
  );
}
