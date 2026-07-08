import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, CheckCircle2, AlertTriangle, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import StepProgress from "@/components/StepProgress";
import PageWrapper from "@/components/PageWrapper";

function dist(a: any, b: any) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function angle(p1: any, p2: any) {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x);
}

function angleDiff(a1: number, a2: number) {
  let diff = Math.abs(a1 - a2);
  return Math.min(diff, Math.PI - diff);
}

// Global declaration for MediaPipe
declare global {
  interface Window {
    Pose: any;
    drawConnectors: any;
    drawLandmarks: any;
    POSE_CONNECTIONS: any;
  }
}

const loadScript = (src: string) => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve(true);
    script.onerror = (err) => reject(err);
    document.body.appendChild(script);
  });
};

const PostureAnalysis = () => {
  const navigate = useNavigate();

  const [activeView, setActiveView] = useState<"front" | "side">("front");
  
  const [frontImageSrc, setFrontImageSrc] = useState<string | null>(null);
  const [sideImageSrc, setSideImageSrc] = useState<string | null>(null);

  const [frontScore, setFrontScore] = useState<number | null>(null);
  const [sideScore, setSideScore] = useState<number | null>(null);
  const [frontIssues, setFrontIssues] = useState<string[]>([]);
  const [sideIssues, setSideIssues] = useState<string[]>([]);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [mediaPipeLoaded, setMediaPipeLoaded] = useState(false);

  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const poseRef = useRef<any>(null);

  const [uploadTarget, setUploadTarget] = useState<"front" | "side" | null>(null);

  useEffect(() => {
    const initJS = async () => {
      try {
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js");
        setMediaPipeLoaded(true);
      } catch (e) {
        console.error("Failed to load MediaPipe from CDN", e);
      }
    };
    initJS();
  }, []);

  useEffect(() => {
    if (!mediaPipeLoaded || !window.Pose) return;
    if (poseRef.current) return;

    const pose = new window.Pose({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    });

    pose.setOptions({
      staticImageMode: true,
      modelComplexity: 2,
      smoothLandmarks: true,
      minDetectionConfidence: 0.6,
    });

    pose.onResults(onResults);
    poseRef.current = pose;

    return () => {
      if (poseRef.current) {
        poseRef.current.close();
        poseRef.current = null;
      }
    };
  }, [mediaPipeLoaded]);

  // Use a ref for active upload target since onResults is asynchronous
  const analyzingTargetRef = useRef<"front" | "side" | null>(null);

  const onResults = (results: any) => {
    setIsAnalyzing(false);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    
    if (canvas && ctx && imageRef.current) {
      const img = imageRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

      if (results.poseLandmarks) {
        if (window.drawConnectors && window.POSE_CONNECTIONS) {
          window.drawConnectors(ctx, results.poseLandmarks, window.POSE_CONNECTIONS, { color: '#00FF00', lineWidth: 4 });
        }
        if (window.drawLandmarks) {
          window.drawLandmarks(ctx, results.poseLandmarks, { color: '#FF0000', lineWidth: 2, radius: 3 });
        }
      }
      ctx.restore();
    }

    if (!results.poseLandmarks) {
      alert("No person found in the image. Please try another one.");
      return;
    }

    const lm = results.poseLandmarks;
    const currentView = analyzingTargetRef.current;

    if (currentView === "front") {
      const ls = lm[11], rs = lm[12], lh = lm[23], rh = lm[24], nose = lm[0];
      const midShoulder = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 };
      const midHip = { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2 };
      
      const bodyHeight = dist(midShoulder, midHip);
      if (bodyHeight === 0) return;

      const shoulderTilt = Math.abs(ls.y - rs.y) / bodyHeight;
      const hipTilt = Math.abs(lh.y - rh.y) / bodyHeight;

      const spineVector = angle(midHip, midShoulder);
      const vertical = -Math.PI / 2;
      const spineDeviation = angleDiff(spineVector, vertical);

      const headOffset = Math.abs(nose.x - midShoulder.x) / bodyHeight;

      let score = 10;
      score -= shoulderTilt * 25;
      score -= hipTilt * 25;
      score -= spineDeviation * 8;
      score -= headOffset * 15;
      score = Math.max(0, Math.min(10, score));

      let issues: string[] = [];
      if (shoulderTilt > 0.02) issues.push("Shoulder imbalance");
      if (hipTilt > 0.02) issues.push("Hip imbalance");
      if (spineDeviation > 0.15) issues.push("Spine misalignment");
      if (headOffset > 0.04) issues.push("Forward head posture");

      setFrontScore(score);
      setFrontIssues(issues);
      
      // Select the front tab to show results
      setActiveView("front");
    } else if (currentView === "side") {
      const shoulder = lm[12], hip = lm[24], knee = lm[26], ankle = lm[28], ear = lm[8];

      const bodyHeightSide = dist(shoulder, ankle);
      if (bodyHeightSide === 0) return;

      const headForward = Math.abs(ear.x - shoulder.x) / bodyHeightSide;
      const shoulderForward = Math.abs(shoulder.x - hip.x) / bodyHeightSide;
      const kneeForward = Math.abs(knee.x - hip.x) / bodyHeightSide;

      let score = 10;
      score -= headForward * 20;
      score -= shoulderForward * 20;
      score -= kneeForward * 10;
      score = Math.max(0, Math.min(10, score));

      let issues: string[] = [];
      if (headForward > 0.04) issues.push("Forward head posture");
      if (shoulderForward > 0.04) issues.push("Rounded shoulders");
      if (kneeForward > 0.05) issues.push("Knee misalignment");

      setSideScore(score);
      setSideIssues(issues);
      
      // Select the side tab to show results
      setActiveView("side");
    }
    
    analyzingTargetRef.current = null;
  };

  const handleCaptureClick = (target: "front" | "side") => {
    setUploadTarget(target);
    fileInputRef.current?.click();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }

    // Refresh completely before processing this upload
    setIsAnalyzing(false);
    
    const target = uploadTarget;
    if (target === "front") {
       setFrontImageSrc(null);
       setFrontScore(null);
       setFrontIssues([]);
    } else {
       setSideImageSrc(null);
       setSideScore(null);
       setSideIssues([]);
    }

    // Clear canvas
    if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (target === "front") {
         setFrontImageSrc(src);
      } else {
         setSideImageSrc(src);
      }

      // Switch view instantly to uploaded target
      if (target) setActiveView(target);

      // Reset file input so same file can be uploaded again if needed
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsDataURL(file);
  };

  // Run analysis immediately after the image renders to the DOM
  useEffect(() => {
     if (!imageRef.current || !poseRef.current || !mediaPipeLoaded) return;
     if (!frontImageSrc && !sideImageSrc) return;

     const targetSrc = activeView === "front" ? frontImageSrc : sideImageSrc;
     const targetScore = activeView === "front" ? frontScore : sideScore;

     if (targetSrc && targetScore === null && !isAnalyzing) {
        // Must wait for image to naturally load its dimensions
        const img = imageRef.current;
        if (img.complete && img.naturalHeight !== 0) {
            triggerAnalysis();
        } else {
            img.onload = () => triggerAnalysis();
        }
     }
  }, [frontImageSrc, sideImageSrc, activeView, mediaPipeLoaded]);

  const triggerAnalysis = async () => {
      if (!imageRef.current || !poseRef.current) return;
      setIsAnalyzing(true);
      analyzingTargetRef.current = activeView;
      try {
        await poseRef.current.send({ image: imageRef.current });
      } catch (error) {
         console.error("Error analyzing image:", error);
         setIsAnalyzing(false);
      }
  };


  const progress = (frontScore !== null && sideScore !== null) ? 100 : (frontScore !== null || sideScore !== null) ? 50 : 0;
  
  const currentImageSrc = activeView === "front" ? frontImageSrc : sideImageSrc;
  const currentScore = activeView === "front" ? frontScore : sideScore;
  const currentIssues = activeView === "front" ? frontIssues : sideIssues;

  return (
    <PageWrapper className="bg-muted/40">
      <StepProgress currentStep={4} />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Progress value={progress} className="h-2 rounded-full mb-8" />
        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Camera / Feed Container */}
          <div className="bg-card rounded-2xl shadow-card overflow-hidden">
            
            {/* View Toggles Header */}
            <div className="flex border-b">
               <button 
                  onClick={() => setActiveView("front")}
                  className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeView === "front" ? "bg-muted text-primary border-b-2 border-primary" : "text-muted-foreground hover:bg-muted/50"}`}
               >
                  Front View
               </button>
               <button 
                  onClick={() => setActiveView("side")}
                  className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeView === "side" ? "bg-muted text-primary border-b-2 border-primary" : "text-muted-foreground hover:bg-muted/50"}`}
               >
                  Side View
               </button>
            </div>

            <div className="aspect-[4/3] bg-gradient-to-br from-muted to-muted/60 relative flex flex-col items-center justify-center gap-4">
               {!currentImageSrc ? (
                  <>
                     <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center">
                       <Camera className="w-7 h-7 text-primary-foreground" />
                     </div>
                     <p className="text-muted-foreground text-sm font-medium">Image Preview</p>
                     <div className="bg-accent/10 text-accent text-xs font-semibold px-4 py-1.5 rounded-full">
                       Upload {activeView} view photo
                     </div>
                  </>
               ) : (
                  <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                     <img
                       ref={imageRef}
                       src={currentImageSrc}
                       alt="Upload Preview"
                       crossOrigin="anonymous"
                       className="absolute inset-0 w-full h-full object-contain opacity-0 pointer-events-none"
                     />
                     <canvas ref={canvasRef} className="w-full h-full object-contain z-20" />
                     
                     {/* Show raw image until canvas is fully rendered with skeleton */}
                     {(!currentScore && !isAnalyzing) && (
                        <img
                          src={currentImageSrc}
                          alt="bg"
                          className="absolute inset-0 w-full h-full object-contain z-10"
                        />
                     )}

                     {isAnalyzing && (
                        <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/50 backdrop-blur-sm">
                           <div className="flex flex-col items-center justify-center text-primary gap-2">
                              <Loader2 className="w-8 h-8 animate-spin" />
                              <span className="font-semibold text-sm">Analyzing {activeView} posture...</span>
                           </div>
                        </div>
                     )}
                  </div>
               )}
            </div>
            
            <input
               type="file"
               accept="image/*"
               ref={fileInputRef}
               className="hidden"
               onChange={handleImageUpload}
            />

            <div className="p-4 flex gap-3">
              <Button
                onClick={() => handleCaptureClick("front")}
                variant={frontScore !== null ? "secondary" : "default"}
                disabled={isAnalyzing}
                className={`flex-1 rounded-xl h-11 font-semibold active:scale-[0.97] transition-transform ${frontScore === null ? "gradient-primary text-primary-foreground" : ""}`}
              >
                <Upload className="w-4 h-4 mr-2" />
                {frontScore !== null ? "Re-Upload Front" : "Upload Front View"}
              </Button>
              <Button
                onClick={() => handleCaptureClick("side")}
                variant={sideScore !== null ? "secondary" : "default"}
                disabled={isAnalyzing}
                className={`flex-1 rounded-xl h-11 font-semibold active:scale-[0.97] transition-transform ${sideScore === null ? "gradient-primary text-primary-foreground" : ""}`}
              >
                <Upload className="w-4 h-4 mr-2" />
                {sideScore !== null ? "Re-Upload Side" : "Upload Side View"}
              </Button>
            </div>
          </div>

          {/* Indicators Container */}
          <div className="bg-card rounded-2xl shadow-card p-6 flex flex-col">
            <h3 className="font-bold text-lg mb-1">Real-Time Posture Indicators</h3>
            <p className="text-muted-foreground text-sm mb-6">Live feedback from AI analysis</p>
            
            <div className="flex-1 space-y-4">
              {currentScore === null && !isAnalyzing && (
                 <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <CheckCircle2 className="w-8 h-8 mb-2 opacity-50" />
                    <p className="text-sm font-medium">Please upload an image to begin.</p>
                 </div>
              )}

              {isAnalyzing && (
                 <div className="flex flex-col items-center justify-center h-full text-foreground/50 animate-pulse">
                    <p className="text-sm font-medium">Processing skeletal keypoints...</p>
                 </div>
              )}

              {!isAnalyzing && currentScore !== null && (
                 <>
                   <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 mb-6">
                      <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Overall Score</span>
                      <div className="flex items-center gap-2">
                         <span className={`text-2xl font-black ${currentScore >= 7 ? 'text-green-500' : currentScore >= 4 ? 'text-amber-500' : 'text-red-500'}`}>
                           {currentScore.toFixed(1)}<span className="text-sm text-muted-foreground">/10</span>
                         </span>
                      </div>
                   </div>

                   {currentIssues.length === 0 ? (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                        <span className="text-sm font-medium text-foreground">Alignment</span>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-500">
                           <CheckCircle2 className="w-4 h-4" /> Good
                        </span>
                      </div>
                   ) : (
                      currentIssues.map((issue) => (
                         <div key={issue} className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                           <span className="text-sm font-medium text-foreground">{issue}</span>
                           <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-500">
                              <AlertTriangle className="w-4 h-4" /> Adjust
                           </span>
                         </div>
                      ))
                   )}
                 </>
              )}
            </div>

            <Button
              onClick={() => {
                localStorage.setItem("userPostureData", JSON.stringify({ frontScore, sideScore, frontIssues, sideIssues }));
                navigate("/gait");
              }}
              disabled={frontScore === null || sideScore === null}
              className="w-full mt-8 gradient-primary text-primary-foreground h-11 rounded-xl font-semibold active:scale-[0.97] transition-transform disabled:opacity-50"
            >
              Continue to Gait Analysis
            </Button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default PostureAnalysis;
