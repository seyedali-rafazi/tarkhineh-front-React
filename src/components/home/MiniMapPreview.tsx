"use client";

import React, { useEffect, useMemo, useState } from "react";

const TILE_SIZE = 256;

interface MiniMapPreviewProps {
  lat: number;
  lon: number;
  zoom?: number;
  alt?: string;
  className?: string;
}

function latLonToWorldPixel(lat: number, lon: number, zoom: number) {
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const worldX = ((lon + 180) / 360) * scale;
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const worldY =
    (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { worldX, worldY };
}

function getTileUrl(
  zoom: number,
  x: number,
  y: number,
  provider: "osm" | "carto"
): string {
  const maxTile = Math.pow(2, zoom);
  const wrappedX = ((x % maxTile) + maxTile) % maxTile;
  if (y < 0 || y >= maxTile) return "";
  if (provider === "carto") {
    return `https://a.basemaps.cartocdn.com/rastertiles/voyager/${zoom}/${wrappedX}/${y}.png`;
  }
  return `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${y}.png`;
}

export default function MiniMapPreview({
  lat,
  lon,
  zoom = 13,
  alt = "نقشه موقعیت انتخاب‌شده",
  className = "",
}: MiniMapPreviewProps) {
  const [tileErrors, setTileErrors] = useState<Record<string, 1 | 2>>({});

  const safeLat = Number.isFinite(lat) ? lat : 35.7575;
  const safeLon = Number.isFinite(lon) ? lon : 51.41;

  useEffect(() => {
    setTileErrors({});
  }, [safeLat, safeLon, zoom]);

  const { tiles, shiftX, shiftY } = useMemo(() => {
    const { worldX, worldY } = latLonToWorldPixel(safeLat, safeLon, zoom);
    const centerTileX = Math.floor(worldX / TILE_SIZE);
    const centerTileY = Math.floor(worldY / TILE_SIZE);
    const fracX = worldX - centerTileX * TILE_SIZE;
    const fracY = worldY - centerTileY * TILE_SIZE;

    const list: Array<{ key: string; x: number; y: number; dx: number; dy: number }> = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        list.push({
          key: `${zoom}-${centerTileX + dx}-${centerTileY + dy}`,
          x: centerTileX + dx,
          y: centerTileY + dy,
          dx,
          dy,
        });
      }
    }

    return {
      tiles: list,
      shiftX: TILE_SIZE / 2 - fracX,
      shiftY: TILE_SIZE / 2 - fracY,
    };
  }, [safeLat, safeLon, zoom]);

  const handleTileError = (key: string) => {
    setTileErrors((prev) => {
      const current = prev[key] || 0;
      if (current >= 2) return prev;
      return { ...prev, [key]: (current + 1) as 1 | 2 };
    });
  };

  return (
    <div
      dir="ltr"
      aria-label={alt}
      className={`relative w-full h-full overflow-hidden bg-[#EBF0EA] pointer-events-none select-none ${className}`}
    >
      {/* Fallback static background shown only if tiles are still loading or offline */}
      <img
        src="/styles/Map.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-35 blur-[1px]"
      />

      {/* Live 3x3 Web Mercator tile grid centered on exact (lat, lon) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: `${TILE_SIZE * 3}px`,
          height: `${TILE_SIZE * 3}px`,
          transform: `translate(calc(-50% + ${shiftX}px), calc(-50% + ${shiftY}px))`,
        }}
      >
        {tiles.map((tile) => {
          const errStage = tileErrors[tile.key] || 0;
          if (errStage >= 2) return null;
          const provider = errStage === 1 ? "carto" : "osm";
          const url = getTileUrl(zoom, tile.x, tile.y, provider);
          if (!url) return null;

          return (
            <img
              key={`${tile.key}-${provider}`}
              src={url}
              alt=""
              width={TILE_SIZE}
              height={TILE_SIZE}
              loading="eager"
              decoding="async"
              draggable={false}
              onError={() => handleTileError(tile.key)}
              style={{
                position: "absolute",
                left: `${(tile.dx + 1) * TILE_SIZE}px`,
                top: `${(tile.dy + 1) * TILE_SIZE}px`,
                width: `${TILE_SIZE}px`,
                height: `${TILE_SIZE}px`,
                maxWidth: "none",
              }}
              className="object-cover"
            />
          );
        })}
      </div>
    </div>
  );
}
