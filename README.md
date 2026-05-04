# Comic-Con Parking System ER Diagram and Demo

This repository contains the Entity-Relationship Diagram and a simple parking system demo for Comic-Con India.

## Contents

- `ERD.md` — Mermaid-based ER diagram representing:
  - vehicles and vehicle types
  - access categories (VIP, exhibitors, staff, cosplayers, EV charging)
  - parking spots, zones, and spot categories
  - parking sessions with entry/exit timestamps
  - tickets and payment records
  - rate plans for charge calculation
- `ERD.svg` — exported visual ER diagram image
- `index.html` — demo frontend to register vehicles, allocate spots, view parked vehicles, and manage sessions
- `styles.css` — styling for the demo UI
- `app.js` — example JavaScript implementing the parking model and session logic

## How to use

Open `index.html` in a browser to run the demo app. The form allows parking a vehicle, assigns a valid spot, captures entry and exit timestamps, and records payments.

## Notes

- The demo is a frontend-only simulation and stores data in-memory.
- It demonstrates the system design with vehicle reuse, spot reuse, reserved categories, EV spots, tickets, and payment records.
