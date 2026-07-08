import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import StepProgress from "@/components/StepProgress";
import PageWrapper from "@/components/PageWrapper";

const questions = [
  { q: "How would you describe your sleep quality?", options: ["Light & interrupted", "Deep & warm", "Moderate & variable"] },
  { q: "What best describes your appetite?", options: ["Irregular, sometimes skip meals", "Strong, get irritable if hungry", "Steady, can skip without issue"] },
  { q: "How is your typical energy level?", options: ["Bursts of energy, tire easily", "Moderate but consistent", "High stamina, slow to start"] },
  { q: "Which body frame best matches yours?", options: ["Thin, lean frame", "Medium, muscular build", "Broad, sturdy frame"] },
  { q: "How do you handle stress?", options: ["Anxiety & worry", "Frustration & intensity", "Calm withdrawal"] },
];

const doshaMapping: Record<number, string[]> = {
  0: ["light", "deep", "moderate"], // Sleep
  1: ["irregular", "strong", "steady"], // Appetite
  2: ["bursts", "moderate", "high_stamina"], // Energy
  3: ["thin", "medium", "broad"], // Body frame
  4: ["anxiety", "frustration", "calm"], // Stress
};

const Questionnaire = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answered = Object.keys(answers).length;
  const progress = (answered / questions.length) * 100;

  const handleSubmit = () => {
     // Transform numeric selections into the strings the Dosha Engine expects
     const mappedAnswers = {
       sleep: doshaMapping[0][answers[0]],
       appetite: doshaMapping[1][answers[1]],
       energy: doshaMapping[2][answers[2]],
       body: doshaMapping[3][answers[3]],
       stress: doshaMapping[4][answers[4]],
     };
     
     localStorage.setItem("userDoshaAnswers", JSON.stringify(mappedAnswers));
     navigate("/results");
  };

  return (
    <PageWrapper className="bg-muted/40">
      <StepProgress currentStep={6} />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Progress value={progress} className="h-2 rounded-full mb-8" />
        <h2 className="text-2xl font-bold mb-1">Wellness Questionnaire</h2>
        <p className="text-muted-foreground text-sm mb-8">Help us understand your body constitution</p>
        <div className="space-y-6">
          {questions.map((item, qi) => (
            <div key={qi} className="bg-card rounded-2xl shadow-card p-6">
              <p className="font-semibold text-sm mb-4">{qi + 1}. {item.q}</p>
              <div className="space-y-2">
                {item.options.map((opt, oi) => (
                  <label
                    key={oi}
                    onClick={() => setAnswers({ ...answers, [qi]: oi })}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors duration-200 ${
                      answers[qi] === oi ? "bg-primary/10 ring-1 ring-primary" : "bg-muted/50 hover:bg-muted"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                      answers[qi] === oi ? "border-primary" : "border-muted-foreground/40"
                    }`}>
                      {answers[qi] === oi && <div className="w-2 h-2 rounded-full gradient-primary" />}
                    </div>
                    <span className="text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <Button
          onClick={handleSubmit}
          disabled={answered < questions.length}
          className="w-full mt-8 gradient-primary text-primary-foreground h-12 rounded-xl font-semibold active:scale-[0.97] transition-transform disabled:opacity-50"
        >
          Submit Answers
        </Button>
      </div>
    </PageWrapper>
  );
};

export default Questionnaire;
