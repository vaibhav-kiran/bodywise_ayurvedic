import { useNavigate } from "react-router-dom";
import { Dumbbell, Apple, Lightbulb, RotateCcw, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepProgress from "@/components/StepProgress";
import PageWrapper from "@/components/PageWrapper";

const exercises = [
  { name: "Cat-Cow Stretch", reps: "10 reps × 3 sets", icon: "🧘" },
  { name: "Wall Angels", reps: "8 reps × 2 sets", icon: "🦅" },
  { name: "Single-Leg Balance", reps: "30s each side", icon: "🦩" },
  { name: "Chin Tucks", reps: "12 reps × 3 sets", icon: "🙆" },
];

const diet = [
  { type: "Vata", tip: "Warm, cooked meals with healthy fats — soups, stews, root vegetables. Avoid raw cold foods." },
  { type: "Pitta", tip: "Cool, fresh foods — salads, sweet fruits, coconut water. Limit spicy and fried foods." },
  { type: "Kapha", tip: "Light, warm meals with spices — steamed veggies, legumes, ginger tea. Reduce dairy and sweets." },
];

const lifestyle = [
  "Maintain consistent sleep & wake times — aim for 7-8 hours",
  "Take posture breaks every 45 minutes during desk work",
  "Practice 10 minutes of mindful breathing daily",
  "Stay hydrated — warm water preferred for Vata types",
];

const Healing = () => {
  const navigate = useNavigate();

  return (
    <PageWrapper className="bg-muted/40">
      <StepProgress currentStep={8} />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-10">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">Start Your Healing Journey</h2>
          <p className="text-muted-foreground text-sm">Personalized recommendations based on your analysis</p>
        </div>

        {/* Exercises */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Dumbbell className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">Recommended Exercises</h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {exercises.map((ex) => (
              <div key={ex.name} className="bg-card rounded-2xl shadow-card p-5 flex items-center gap-4 hover:shadow-card-hover transition-shadow duration-300">
                <div className="text-3xl">{ex.icon}</div>
                <div>
                  <p className="font-semibold text-sm">{ex.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{ex.reps}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Diet */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Apple className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">Diet Suggestions by Body Type</h3>
          </div>
          <div className="space-y-3">
            {diet.map((d) => (
              <div key={d.type} className="bg-card rounded-2xl shadow-card p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">{d.type}</span>
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{d.tip}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Lifestyle */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Lightbulb className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">Lifestyle Tips</h3>
          </div>
          <div className="bg-card rounded-2xl shadow-card p-6">
            <ul className="space-y-3">
              {lifestyle.map((tip, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-0.5 w-2 h-2 rounded-full gradient-primary shrink-0" />
                  <span className="text-muted-foreground">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button className="flex-1 gradient-primary text-primary-foreground h-12 rounded-xl font-semibold active:scale-[0.97] transition-transform gap-2">
            <TrendingUp className="w-4 h-4" /> Track Progress
          </Button>
          <Button onClick={() => navigate("/")} variant="outline" className="flex-1 h-12 rounded-xl font-semibold active:scale-[0.97] transition-transform gap-2">
            <RotateCcw className="w-4 h-4" /> Re-analyze
          </Button>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Healing;
