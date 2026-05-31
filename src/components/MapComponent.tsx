import React, { useEffect, useRef, useState } from "react";
import { Search, Filter, AlertTriangle, Eye, Navigation, CheckSquare } from "lucide-react";
import { RoadIssue } from "../types";

declare global {
  interface Window {
    L: any;
  }
}

interface MapComponentProps {
  issues: RoadIssue[];
  onSelectIssue: (issue: RoadIssue) => void;
  isDarkMode: boolean;
  selectedIssueId?: string | null;
}

export default function MapComponent({ issues, onSelectIssue, isDarkMode, selectedIssueId }: MapComponentProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Filtering states
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = ["Pothole", "Crack", "Waterlogging", "Broken streetlight", "Construction damage"];
  const severities = ["low", "medium", "critical"];

  // Apply filters to issues
  const filteredIssues = issues.filter(issue => {
    const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter;
    const matchesSeverity = severityFilter === "all" || issue.severity === severityFilter;
    const matchesSearch = searchQuery === "" ||
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.roadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.district.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSeverity && matchesSearch;
  });

  // Re-render markers when filteredIssues or theme changes
  useEffect(() => {
    // If window.L (Leaflet) is not loaded yet, or container doesn't exist, skip
    if (!window.L || !mapContainerRef.current) return;

    // 1. Initialize map if not already done
    if (!mapInstanceRef.current) {
      try {
        // Center of NYC as default
        const defaultCenter = [40.730610, -73.935242]; 
        const defaultZoom = 12;

        const map = window.L.map(mapContainerRef.current, {
          center: defaultCenter,
          zoom: defaultZoom,
          zoomControl: true,
          attributionControl: false
        });

        mapInstanceRef.current = map;
      } catch (err) {
        console.error("Leaflet map initialization failure:", err);
      }
    }

    const map = mapInstanceRef.current;
    if (!map) return;

    // 2. Set map tiles based on isDarkMode (CartoDB Voyager or CartoDB Dark Matter)
    const oldTileLayer = (map as any)._tileLayer;
    if (oldTileLayer) {
      map.removeLayer(oldTileLayer);
    }

    const tileUrl = isDarkMode
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

    const newTileLayer = window.L.tileLayer(tileUrl, {
      maxZoom: 19
    }).addTo(map);
    (map as any)._tileLayer = newTileLayer;

    // 3. Clear existing markers
    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    // 4. Draw markers for filtered issues
    filteredIssues.forEach(issue => {
      // Determine marker color
      // Red = critical, Orange/Amber = medium, Green = completed/resolved, Blue = submitted/under review
      let markerColor = "#3b82f6"; // Blue default
      if (issue.status === "Completed") {
        markerColor = "#10b981"; // Green
      } else if (issue.severity === "critical") {
        markerColor = "#ef4444"; // Red
      } else if (issue.severity === "medium") {
        markerColor = "#f97316"; // Orange
      }

      // Create a gorgeous SVG colored circular pulse marker
      const pulseHtml = `
        <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background-color: ${markerColor}; opacity: 0.3; animation: pulse 2s infinite ease-in-out;"></div>
          <div style="position: relative; width: 12px; height: 12px; border-radius: 50%; background-color: ${markerColor}; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.4);"></div>
        </div>
        <style>
          @keyframes pulse {
            0% { transform: scale(0.6); opacity: 0.6; }
            100% { transform: scale(1.6); opacity: 0; }
          }
        </style>
      `;

      const customIcon = window.L.divIcon({
        html: pulseHtml,
        className: "custom-leaflet-pulse-icon",
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = window.L.marker([issue.latitude, issue.longitude], { icon: customIcon })
        .addTo(map);

      // Create a beautiful popup content block
      const badgeSeverityClass = issue.severity === "critical"
        ? "bg-red-500/10 border-red-500/20 text-red-500"
        : issue.severity === "medium"
        ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
        : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500";

      const badgeCategoryClass = "bg-slate-500/15 border-slate-500/20 text-slate-300";

      const popupHtml = `
        <div style="padding: 10px; min-width: 220px; font-family: sans-serif;">
          <div style="font-weight: 800; font-size: 14px; margin-bottom: 4px; line-height: 1.3;">
            ${issue.title}
          </div>
          <div style="font-size: 11px; color: #94a3b8; font-weight: 500; margin-bottom: 8px;">
            📍 ${issue.roadName}, ${issue.district}
          </div>
          <div style="display: flex; gap: 4px; margin-bottom: 10px;">
            <span style="font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 4px; text-transform: uppercase;" class="${badgeSeverityClass}">
              ${issue.severity}
            </span>
            <span style="font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 4px; text-transform: uppercase;" class="${badgeCategoryClass}">
              ${issue.category}
            </span>
          </div>
          <div style="font-size: 12px; line-height: 1.4; margin-bottom: 10px; max-height: 50px; overflow: hidden; text-overflow: ellipsis;">
            ${issue.description}
          </div>
          <button id="view-popup-btn-${issue.id}" style="width: 100%; background: #4f46e5; color: white; border: none; padding: 5px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; transition: background 0.15s;">
            Inspect Complaint
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      // Listen for popup open and attach event listener to the inspect button
      marker.on("popupopen", () => {
        const btn = document.getElementById(`view-popup-btn-${issue.id}`);
        if (btn) {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            onSelectIssue(issue);
            map.closePopup();
          });
        }
      });

      markersRef.current.push(marker);

      // If this marker is the currently selected issue on master dashboard view, bounce/fly the map viewport to center on it!
      if (selectedIssueId && selectedIssueId === issue.id) {
        map.flyTo([issue.latitude, issue.longitude], 15, {
          duration: 1.5
        });
        marker.openPopup();
      }
    });

    // Clean viewport bounding box helper
    if (filteredIssues.length > 0 && !selectedIssueId) {
      const coords = filteredIssues.map(i => [i.latitude, i.longitude] as [number, number]);
      const bounds = window.L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [40, 40] });
    }

  }, [filteredIssues, isDarkMode, selectedIssueId]);

  // Clean-up effect
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Handle fly to user location geolocation trigger
  const handleLocateUser = () => {
    if (!navigator.geolocation || !mapInstanceRef.current) {
      alert("Geolocation is not supported by your browser or frame container permissions.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        mapInstanceRef.current.flyTo([latitude, longitude], 15, { duration: 1.5 });
        
        // Temporarily draw a pulsing user marker
        const userIconPulse = window.L.divIcon({
          html: `
            <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
              <div style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background-color: #4f46e5; opacity: 0.4; animation: pulse 1.5s infinite ease-in-out;"></div>
              <div style="position: relative; width: 14px; height: 14px; border-radius: 50%; background-color: #4f46e5; border: 2.5px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>
            </div>
          `,
          className: "user-loc-pulse",
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        window.L.marker([latitude, longitude], { icon: userIconPulse }).addTo(mapInstanceRef.current)
          .bindPopup(`<b>Your Current Location</b><br/>Search or report issues around this location!`, { closeButton: false })
          .openPopup();
      },
      (err) => {
        console.warn("Geolocation positioning issue:", err);
        // Default jump somewhere realistic if blocked (Empire State block center)
        mapInstanceRef.current.flyTo([40.7484, -73.9857], 14, { duration: 1.2 });
      }
    );
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Map Control Filters Toolbar */}
      <div className={`p-4 rounded-xl border flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between ${
        isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
      }`}>
        <div className="flex-1 relative">
          <Search className={`absolute left-3 top-2.5 w-4 h-4 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`} />
          <input
            id="map-search-input"
            type="text"
            placeholder="Search by title, road name, or district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full py-2 pl-9 pr-4 rounded-lg text-xs outline-none transition-all ${
              isDarkMode
                ? "bg-slate-950 text-slate-100 border border-slate-800 focus:border-blue-500/60"
                : "bg-slate-50 text-slate-900 border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <div className="flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              id="map-filter-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`py-2 px-3 rounded-lg text-[11px] font-medium border outline-none cursor-pointer ${
                isDarkMode
                  ? "bg-slate-950 border-slate-800 text-slate-200 focus:border-blue-500"
                  : "bg-slate-50 border-slate-200 text-slate-700 focus:border-blue-600"
              }`}
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Severity Filter */}
          <select
            id="map-filter-severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className={`py-2 px-3 rounded-lg text-[11px] font-medium border outline-none cursor-pointer ${
              isDarkMode
                ? "bg-slate-950 border-slate-800 text-slate-200 focus:border-blue-500"
                : "bg-slate-50 border-slate-200 text-slate-700 focus:border-blue-600"
            }`}
          >
            <option value="all">All Severities</option>
            {severities.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* User Location Button */}
          <button
            id="map-locate-btn"
            onClick={handleLocateUser}
            className="p-2 sm:px-3 sm:py-1.5 rounded-lg border border-blue-500/20 text-blue-400 bg-blue-500/5 hover:bg-blue-600 hover:text-white transition-all flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer shadow-sm"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">My Location</span>
          </button>
        </div>
      </div>

      {/* Main Map Container Wrapper */}
      <div className="relative flex-1 rounded-2xl overflow-hidden min-h-[380px] lg:min-h-[460px] border border-white/5 shadow-2xl bg-slate-950">
        
        {/* Leaflet container container node */}
        <div 
          ref={mapContainerRef} 
          id="road-leaflet-map" 
          className="w-full h-full absolute inset-0 z-0" 
        />

        {/* Dynamic Legend overlay map card (glassmorphed) */}
        <div className="absolute bottom-4 left-4 z-10 p-3.5 rounded-xl glass-panel text-[11px] pointer-events-auto space-y-2 bg-slate-950/80 shadow-lg border border-slate-800/80 max-w-[170px]">
          <h4 className="font-bold text-[10px] tracking-wider text-slate-400 uppercase">TELEMETRY LEVEL Map</h4>
          <div className="space-y-1.5 font-semibold text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 pointer-events-none" />
              <span>Critical Damage</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 pointer-events-none" />
              <span>Medium Issue</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 pointer-events-none" />
              <span>Pending / Review</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 pointer-events-none" />
              <span>Resolved Repair</span>
            </div>
          </div>
          <div className="pt-2 border-t border-white/5 font-mono text-[9px] text-slate-400 italic">
            Displaying {filteredIssues.length} of {issues.length} records.
          </div>
        </div>

      </div>
    </div>
  );
}
