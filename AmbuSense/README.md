# AmbuClear – Smart Traffic Signal for Ambulance Priority

This project detects ambulances using YOLOv8 and automatically controls traffic signals via Arduino.
A MERN-based dashboard displays live video, signal status, and event logs.

## Tech Stack
- YOLOv8 (Computer Vision)
- Node.js + Express
- MongoDB
- React
- Arduino

## How it works
1. Camera detects ambulance
2. Backend switches signal to GREEN
3. Arduino controls traffic light
4. After ambulance passes → RED
5. Dashboard shows everything live
