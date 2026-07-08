import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import StepProgress from "@/components/StepProgress";
import PageWrapper from "@/components/PageWrapper";

// --- DOSHA LOGIC ---
function calculateDosha(data: any) {
  let vata = 0;
  let pitta = 0;
  let kapha = 0;

  const { answers, frontScore, sideScore, gaitScore, issues } = data;

  // Questionnaire
  if (answers?.sleep === "light") vata += 3;
  if (answers?.sleep === "deep") kapha += 3;
  if (answers?.sleep === "moderate") pitta += 2;

  if (answers?.appetite === "irregular") vata += 3;
  if (answers?.appetite === "strong") pitta += 3;
  if (answers?.appetite === "steady") kapha += 2;

  if (answers?.energy === "bursts") vata += 3;
  if (answers?.energy === "moderate") pitta += 2;
  if (answers?.energy === "high_stamina") kapha += 3;

  if (answers?.body === "thin") vata += 3;
  if (answers?.body === "medium") pitta += 3;
  if (answers?.body === "broad") kapha += 3;

  if (answers?.stress === "anxiety") vata += 3;
  if (answers?.stress === "frustration") pitta += 3;
  if (answers?.stress === "calm") kapha += 3;

  // Posture
  if (frontScore < 6) vata += 1;
  if (sideScore < 6) vata += 1;
  if (frontScore > 7 && sideScore > 7) pitta += 1;

  // Gait
  if (gaitScore > 7) kapha += 2;
  if (gaitScore < 6) vata += 2;

  // Issues
  if (issues?.includes("Shoulder imbalance")) vata += 1;
  if (issues?.includes("Spine misalignment")) vata += 1;
  if (issues?.includes("Forward head posture")) pitta += 1;

  const total = vata + pitta + kapha;
  if (total === 0) return { vata: "33.3", pitta: "33.3", kapha: "33.3", dominant: "Balanced" };

  return {
    vata: ((vata / total) * 100).toFixed(1),
    pitta: ((pitta / total) * 100).toFixed(1),
    kapha: ((kapha / total) * 100).toFixed(1),
    dominant:
      vata > pitta && vata > kapha
        ? "Vata"
        : pitta > kapha
        ? "Pitta"
        : "Kapha",
  };
}

// -------------------

const insights = [
  "Mild right shoulder elevation detected — may indicate trapezius imbalance",
  "Slight lateral gait deviation observed — recommend balance exercises",
  "Forward head posture within acceptable range — monitor during desk work",
];

const Results = () => {
  const navigate = useNavigate();

  // State to hold dynamically compiled user data
  const [analysisData, setAnalysisData] = useState<any>(null);

  useEffect(() => {
     // Pull dynamic answers
     const localDosha = localStorage.getItem("userDoshaAnswers");
     const localPosture = localStorage.getItem("userPostureData");

     let answers = {
       sleep: "light",
       appetite: "irregular",
       energy: "bursts",
       body: "thin",
       stress: "anxiety",
     };

     let frontScore = 8.5;
     let sideScore = 6.8;
     let issues = ["Shoulder imbalance", "Forward head posture"];
     
     if (localDosha) {
        try { answers = JSON.parse(localDosha); } catch(e) {}
     }
     
     if (localPosture) {
        try {
           const mappedPosture = JSON.parse(localPosture);
           frontScore = mappedPosture.frontScore ?? frontScore;
           sideScore = mappedPosture.sideScore ?? sideScore;
           
           // Combine arrays uniquely
           const rawIssues = [...(mappedPosture.frontIssues || []), ...(mappedPosture.sideIssues || [])];
           issues = Array.from(new Set(rawIssues));
        } catch(e) {}
     }

     setAnalysisData({
        frontScore,
        sideScore,
        gaitScore: 8, // Fixed as requested by user
        issues,
        answers,
     });
  }, []);

  if (!analysisData) {
     return null; // or a loader
  }

  const doshaResult = calculateDosha(analysisData);

  // Map Dosha properties to UI requirements
  const bodyType = [
    { name: "Vata", pct: parseFloat(doshaResult.vata), color: "from-purple-400 to-purple-600" },
    { name: "Pitta", pct: parseFloat(doshaResult.pitta), color: "from-rose-400 to-orange-500" },
    { name: "Kapha", pct: parseFloat(doshaResult.kapha), color: "from-emerald-400 to-green-500" },
  ];

  // Derive dynamic description
  let description = "";
  if (doshaResult.dominant === "Vata") {
    description = "Your results indicate a Vata-dominant tendency, associated with movement variability and lighter body patterns. Your posture shows minor asymmetry in the shoulder region, which is common and can be improved with targeted exercises.";
  } else if (doshaResult.dominant === "Pitta") {
    description = "Your results indicate a Pitta-dominant tendency, reflecting balanced structure and strong metabolism. Your gait pattern is exceptionally stable, and we recommend maintaining your core strength.";
  } else if (doshaResult.dominant === "Kapha") {
    description = "Your results indicate a Kapha-dominant tendency, linked to stability, endurance, and steady body patterns. We recommend a combination of dynamic movement and dietary adjustments aligned with your body type to optimize wellness.";
  } else {
    description = "Your results indicate a Balanced constitution. Your posture and alignment are highly symmetric. Keep up the good work and maintain mindful movement practices.";
  }

  return (
    <PageWrapper className="bg-muted/40">
      <StepProgress currentStep={7} />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h2 className="text-2xl font-bold mb-1">Your Analysis Results</h2>
          <p className="text-muted-foreground text-sm">Comprehensive health assessment based on your tests</p>
        </div>

        {/* 🧬 Dosha Analysis Section */}
        <div className="bg-card rounded-2xl shadow-card p-6">
          <div className="flex sm:flex-row flex-col sm:items-center justify-between gap-4 mb-6">
            <h3 className="font-bold text-lg">🧬 Dosha Analysis</h3>
            <div className="flex items-center gap-2 bg-gradient-to-r from-muted to-muted/50 rounded-full px-4 py-1.5 border border-border/50">
              <span className="text-sm text-muted-foreground">Dominant Dosha:</span>
              <span className="font-extrabold tracking-wide text-primary">👉 {doshaResult.dominant}</span>
            </div>
          </div>
          
          <div className="space-y-4">
            {bodyType.map((bt) => {
              const isDominant = bt.name === doshaResult.dominant;
              return (
                <div 
                  key={bt.name} 
                  className={`relative p-4 rounded-xl transition-all duration-300 ${
                    isDominant 
                      ? "bg-background border border-primary/30 shadow-[0_0_20px_rgba(var(--primary),0.1)] scale-[1.02] z-10" 
                      : "bg-transparent border border-transparent"
                  }`}
                >
                  {isDominant && (
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 via-primary/5 to-transparent rounded-xl blur-sm -z-10" />
                  )}
                  <div className="flex justify-between text-sm mb-2">
                    <span className={`font-bold ${isDominant ? "text-foreground" : "text-muted-foreground"}`}>
                      {bt.name}
                    </span>
                    <span className={`font-semibold tabular-nums ${isDominant ? "text-foreground" : "text-muted-foreground"}`}>
                      {bt.pct}%
                    </span>
                  </div>
                  <div className="h-4 bg-muted/60 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${bt.color} transition-all duration-1000 ease-out`} 
                      style={{ width: `${bt.pct}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scores */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-card rounded-2xl shadow-card p-6 text-center">
             <div className="text-4xl font-extrabold text-blue-500 tabular-nums mb-1">
               {(analysisData.frontScore * 10).toFixed(0)}
             </div>
             <div className="text-sm text-muted-foreground font-medium">Front Posture</div>
             <Progress value={analysisData.frontScore * 10} className="h-1.5 rounded-full mt-4 [&>div]:bg-blue-500" />
          </div>
          <div className="bg-card rounded-2xl shadow-card p-6 text-center">
             <div className="text-4xl font-extrabold text-indigo-500 tabular-nums mb-1">
               {(analysisData.sideScore * 10).toFixed(0)}
             </div>
             <div className="text-sm text-muted-foreground font-medium">Side Posture</div>
             <Progress value={analysisData.sideScore * 10} className="h-1.5 rounded-full mt-4 [&>div]:bg-indigo-500" />
          </div>
          <div className="bg-card rounded-2xl shadow-card p-6 text-center">
             <div className="text-4xl font-extrabold text-cyan-500 tabular-nums mb-1">
               {(analysisData.gaitScore * 10).toFixed(0)}
             </div>
             <div className="text-sm text-muted-foreground font-medium">Gait Stability</div>
             <Progress value={analysisData.gaitScore * 10} className="h-1.5 rounded-full mt-4 [&>div]:bg-cyan-500" />
          </div>
        </div>

        {/* Insights */}
        <div className="bg-card rounded-2xl shadow-card p-6">
          <h3 className="font-bold mb-4">Key Insights</h3>
          <ul className="space-y-3">
            {insights.map((ins, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="mt-0.5 w-2 h-2 rounded-full gradient-primary shrink-0" />
                <span className="text-muted-foreground">{ins}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Summary */}
        <div className="bg-card rounded-2xl shadow-card p-6">
          <h3 className="font-bold mb-3">AI Summary</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        <Button
          onClick={() => navigate("/healing")}
          size="lg"
          className="w-full gradient-primary text-primary-foreground h-12 rounded-xl font-semibold active:scale-[0.97] transition-transform"
        >
          Start Your Healing Journey →
        </Button>
      </div>
    </PageWrapper>
  );
};

export default Results;
