# SeamCollage

Exact-dimension, gap-free image collage maker with seam overlap and zero distortion.

## Overview

SeamCollage combines uploaded photos into a single raster image at an exact user-specified width and height in pixels (e.g. 1600 × 1000). Designed for clean email attachments and inline embedding, tiles overlap slightly at each seam (5% < overlap < 15%, targeting 10%) so there are zero unsightly white borders, gaps, or distortion.

### Key Features
- **Strict Seam Bounds**: Solves for integer overlap positions where `5 * smallerDimension < 100 * overlapPx < 15 * smallerDimension`.
- **Proportional Cover Fitting**: Images are never stretched or warped. Drag to adjust crop anchor inside any tile.
- **Client-Side Privacy**: All image processing executes strictly in your local browser using the HTML5 Canvas API. Zero network uploads.
- **High-Resolution Export**: Download exact-dimension PNG or JPEG with real-time encoded file size calculation.

## Quick Start (Docker Compose)

```bash
docker compose up --build
```

Access the application at [http://localhost:3000](http://localhost:3000).
