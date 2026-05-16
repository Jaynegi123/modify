import { useEffect, useRef, useState } from "react";

import {
  FaceLandmarker,
  FilesetResolver,
} from "@mediapipe/tasks-vision";

const FaceExpression = () => {

  const videoRef = useRef(null);

  const [expression, setExpression] =
    useState("Loading...");

  useEffect(() => {

    let faceLandmarker;
    let animationRef;

    // Load MediaPipe
    const setupFaceLandmarker = async () => {

      const vision =
        await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
        );

      faceLandmarker =
        await FaceLandmarker.createFromOptions(
          vision,
          {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            },

            runningMode: "VIDEO",

            outputFaceBlendshapes: true,

            numFaces: 1,
          }
        );

      startCamera();
    };

    // Start Camera
    const startCamera = async () => {

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
        });

      videoRef.current.srcObject = stream;

      videoRef.current.onloadedmetadata =
        () => {

          detect();
        };
    };

    // Detect Expressions
    const detect = async () => {

      const video = videoRef.current;

      const predict = async () => {

        if (
          !video ||
          !faceLandmarker
        ) return;

        const results =
          faceLandmarker.detectForVideo(
            video,
            performance.now()
          );

        if (
          results.faceBlendshapes &&
          results.faceBlendshapes.length > 0
        ) {

          const blendshapes =
            results.faceBlendshapes[0]
              .categories;

          // Function to get score
          const getScore = (name) => {

            const shape =
              blendshapes.find(
                (item) =>
                  item.categoryName ===
                  name
              );

            return shape
              ? shape.score
              : 0;
          };

          // Happy
          const smileLeft =
            getScore("mouthSmileLeft");

          const smileRight =
            getScore("mouthSmileRight");

          // Surprised
          const jawOpen =
            getScore("jawOpen");

          const browUp =
            getScore("browInnerUp");

          // Sad
          const frownLeft =
            getScore("mouthFrownLeft");

          const frownRight =
            getScore("mouthFrownRight");

          let currentExpression =
            "Neutral 😐";

          // Happy
          if (
            smileLeft > 0.5 &&
            smileRight > 0.5
          ) {

            currentExpression =
              "Happy 😊";
          }

          // Surprised
          else if (
            jawOpen > 0.2 &&
            browUp > 0.2
          ) {

            currentExpression =
              "Surprised 😲";
          }

          // Sad
          else if (
            frownLeft > 0.01 &&
            frownRight > 0.01
          ) {

            currentExpression =
              "Sad 😢";
          }

          setExpression(
            currentExpression
          );
        }

        animationRef =
          requestAnimationFrame(
            predict
          );
      };

      predict();
    };

    setupFaceLandmarker();

    // Cleanup
    return () => {

      cancelAnimationFrame(
        animationRef
      );

      if (
        videoRef.current?.srcObject
      ) {

        const tracks =
          videoRef.current.srcObject.getTracks();

        tracks.forEach((track) =>
          track.stop()
        );
      }
    };

  }, []);

  return (
    <div
      style={{
        textAlign: "center",
        marginTop: "20px",
      }}
    >
      <h1>
        Face Expression Detector
      </h1>

      <h2>{expression}</h2>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        width="700"
        style={{
          border:
            "3px solid black",
          borderRadius: "12px",
        }}
      />
    </div>
  );
};

export default FaceExpression;