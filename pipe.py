import cv2
import json
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

SAMPLE_RATE = 20

video_path = './a-to-b.mp4'
model_path = './hand_landmarker.task'
frame_list = []
frame_count = 0

BaseOptions = mp.tasks.BaseOptions
HandLandmarker = mp.tasks.vision.HandLandmarker
HandLandmarkerOptions = mp.tasks.vision.HandLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

base_options = BaseOptions(model_asset_path = model_path)
options = HandLandmarkerOptions(
    base_options = base_options,
    running_mode = VisionRunningMode.VIDEO,
    num_hands=1
)

with HandLandmarker.create_from_options(options) as landmarker:
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print("Cannot open file")
        exit()

    while True:
        # Capture frame by frame
        ret, frame = cap.read()

        
        if not ret:
            print("Can't receive frame (stream end?). Exiting...")
            break

        # Operations on each frame here
        if frame_count % SAMPLE_RATE == 0:
            timestamp = int(cap.get(cv2.CAP_PROP_POS_MSEC))
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame_rgb)
            result = landmarker.detect_for_video(mp_image, timestamp)

            if result.hand_landmarks:
                frame_data = [{"x": point.x, "y": point.y, "z": point.z} for point in result.hand_landmarks[0]]
                frame_list.append(frame_data)

        frame_count += 1

with open("output0.json", "w") as f:
    json.dump(frame_list, f)

cap.release()
cv2.destroyAllWindows()
