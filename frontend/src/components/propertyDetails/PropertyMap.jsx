import React, { useState } from "react";
import {
  MapPin,
  Navigation,
  ExternalLink,
  Copy,
  Check,
  Map as MapIcon,
  Satellite,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import toast from "react-hot-toast";

const PropertyMap = ({ propertyName, address }) => {
  const [copied, setCopied] = useState(false);
  const [mapType, setMapType] = useState("m"); // "m" = roadmap, "k" = satellite
  const [zoom, setZoom] = useState(15);

  const areaCityParts = [
    address?.area,
    address?.city,
    address?.state,
    address?.pincode ? String(address.pincode) : "",
    "India",
  ].filter(Boolean);

  const fullAddress = areaCityParts.join(", ");
  // Include area + city + state + pincode so Google places the exact neighborhood pin reliably
  const pinQuery = encodeURIComponent(fullAddress || propertyName || "India");
  const searchQuery = encodeURIComponent(
    [propertyName, ...areaCityParts].filter(Boolean).join(", ")
  );

  // iwloc=B displays the exact pin bubble; t=m (map) or t=k (satellite)
  const embedUrl = `https://maps.google.com/maps?q=${pinQuery}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=B&output=embed`;
  const openMapUrl = `https://www.google.com/maps/search/?api=1&query=${searchQuery}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${pinQuery}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopied(true);
      toast.success("Address copied!");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy address");
    }
  };

  return (
    <section className="hh-map-section" id="location">
      <div className="hh-map-header">
        <div>
          <h2>Where you&apos;ll be</h2>
          <p className="hh-map-address">
            <MapPin size={15} />
            <span>{fullAddress}</span>
          </p>
        </div>

        <div className="hh-map-actions">
          <button
            type="button"
            className="hh-btn-ghost hh-map-btn"
            onClick={handleCopyAddress}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? "Copied" : "Copy address"}</span>
          </button>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hh-btn-ghost hh-map-btn"
          >
            <Navigation size={15} />
            <span>Directions</span>
          </a>
          <a
            href={openMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hh-btn-primary hh-map-btn"
          >
            <ExternalLink size={15} />
            <span>Open in Maps</span>
          </a>
        </div>
      </div>

      {/* Map Toolbar: Map/Satellite + Zoom Controls */}
      <div className="hh-map-toolbar">
        <div className="hh-map-toggle-group">
          <button
            type="button"
            className={`hh-map-pill${mapType === "m" ? " active" : ""}`}
            onClick={() => setMapType("m")}
          >
            <MapIcon size={14} />
            Map
          </button>
          <button
            type="button"
            className={`hh-map-pill${mapType === "k" ? " active" : ""}`}
            onClick={() => setMapType("k")}
          >
            <Satellite size={14} />
            Satellite
          </button>
        </div>

        <div className="hh-map-toggle-group">
          <button
            type="button"
            className="hh-map-pill"
            disabled={zoom <= 11}
            onClick={() => setZoom((z) => Math.max(11, z - 1))}
            aria-label="Zoom out"
          >
            <ZoomOut size={14} />
          </button>
          <span className="hh-map-zoom-label">
            {zoom >= 16 ? "Street" : zoom >= 14 ? "Area" : "City"}
          </span>
          <button
            type="button"
            className="hh-map-pill"
            disabled={zoom >= 18}
            onClick={() => setZoom((z) => Math.min(18, z + 1))}
            aria-label="Zoom in"
          >
            <ZoomIn size={14} />
          </button>
        </div>
      </div>

      <div className="hh-map-frame-wrap">
        <iframe
          key={`${pinQuery}-${mapType}-${zoom}`}
          title={`Google Map location for ${propertyName}`}
          src={embedUrl}
          className={`hh-map-iframe${mapType === "k" ? " satellite" : ""}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      <p className="hh-map-note">
        Pinned to{" "}
        <strong>
          {[address?.area, address?.city].filter(Boolean).join(", ") ||
            fullAddress}
        </strong>
        . Exact doorstep coordinates are shared after booking confirmation. If
        the embedded map is blocked by a browser extension, use{" "}
        <a href={openMapUrl} target="_blank" rel="noopener noreferrer">
          Open in Maps
        </a>
        .
      </p>
    </section>
  );
};

export default PropertyMap;
