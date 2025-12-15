import cv2
import time
import requests
from ultralytics import YOLO

MODEL = "ambulance.pt"
BACKEND = "http://localhost:4000"

model = YOLO(MODEL)
cap = cv2.VideoCapture(0)

last_seen = 0
detected = False

while True:
    ret, frame = cap.read()
    if not ret:
        continue

    res = model(frame, conf=0.5)
    ambulance = False

    for r in res:
        for b in r.boxes:
            if int(b.cls) == 0:
                ambulance = True

    _, jpg = cv2.imencode('.jpg', frame)
    requests.post(f"{BACKEND}/api/vision/frame",
                  files={"frame": jpg.tobytes()})

    now = time.time()

    if ambulance and not detected:
        requests.post(f"{BACKEND}/api/vision/event",
                      json={"type": "ambulance_detected"})
        detected = True
        last_seen = now

    if detected and not ambulance and now - last_seen > 2:
        requests.post(f"{BACKEND}/api/vision/event",
                      json={"type": "ambulance_passed"})
        detected = False

    time.sleep(0.1)
