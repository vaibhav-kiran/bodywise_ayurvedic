import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Smartphone, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepProgress from "@/components/StepProgress";
import PageWrapper from "@/components/PageWrapper";

const GaitAnalysis = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"idle" | "recording" | "done">("idle");
  const [seconds, setSeconds] = useState(10);
  const [graphData, setGraphData] = useState<number[]>([]);

  const startTest = useCallback(() => {
    setPhase("recording");
    setSeconds(10);
    setGraphData([]);
  }, []);

  useEffect(() => {
    if (phase !== "recording") return;
    const interval = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(interval);
          setPhase("done");
          return 0;
        }
        return s - 1;
      });
      setGraphData((prev) => [...prev, Math.random() * 60 + 20]);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  return (
    <PageWrapper className="bg-muted/40">
      <StepProgress currentStep={5} />
      <div className="flex items-center justify-center min-h-[calc(100vh-60px)] px-4">
        <div className="w-full max-w-lg bg-card rounded-2xl shadow-elevated p-8 text-center">
          <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-6">
            <Smartphone className="w-6 h-6 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Walking Analysis</h2>
          <p className="text-muted-foreground text-sm mb-8">
            Keep your phone in your pocket and walk naturally for 10 seconds.
          </p>

          {phase === "idle" && (
            <Button onClick={startTest} size="lg" className="gradient-primary text-primary-foreground rounded-xl px-10 py-6 text-base font-semibold active:scale-[0.97] transition-transform">
              Start Walking Test
            </Button>
          )}

          {phase === "recording" && (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-2 text-primary">
                <Radio className="w-4 h-4 animate-pulse-soft" />
                <span className="text-sm font-semibold">Recording...</span>
              </div>
              <div className="text-5xl font-extrabold gradient-text tabular-nums">{seconds}s</div>
              {/* Mini graph */}
              <div className="h-20 flex items-end gap-1 justify-center">
                {graphData.map((val, i) => (
                  <div
                    key={i}
                    className="w-5 gradient-primary rounded-t-md transition-all duration-300"
                    style={{ height: `${val}%` }}
                  />
                ))}
              </div>
            </div>
          )}

          {phase === "done" && (
            <div className="space-y-6">
              <div className="text-primary font-semibold text-sm">✓ Recording Complete</div>
              <div className="h-20 flex items-end gap-1 justify-center">
                {graphData.map((val, i) => (
                  <div
                    key={i}
                    className="w-5 gradient-primary rounded-t-md"
                    style={{ height: `${val}%` }}
                  />
                ))}
              </div>
              <Button onClick={() => navigate("/questionnaire")} className="gradient-primary text-primary-foreground rounded-xl px-10 h-11 font-semibold active:scale-[0.97] transition-transform">
                Continue
              </Button>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default GaitAnalysis;
