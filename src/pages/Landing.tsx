import { useNavigate } from "react-router-dom";
import { Activity, Eye, Footprints, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageWrapper from "@/components/PageWrapper";

const features = [
  { icon: Eye, title: "Posture Scan", desc: "AI-powered front & side posture analysis with real-time feedback" },
  { icon: Footprints, title: "Gait Analysis", desc: "Motion tracking to assess walking stability and balance" },
  { icon: Activity, title: "Body Type Insight", desc: "Determine your Vata, Pitta, Kapha constitution" },
  { icon: Heart, title: "Personalized Wellness", desc: "Custom exercises, diet & lifestyle recommendations" },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <PageWrapper>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-primary opacity-95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 sm:py-36 text-center">
          <p className="text-primary-foreground/80 text-sm font-medium tracking-widest uppercase mb-4 scroll-reveal">
            AI-Powered Health Analysis
          </p>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-primary-foreground leading-[1.08] tracking-tight text-wrap-balance scroll-reveal" style={{ animationDelay: "80ms" }}>
            Body Alignment &<br />Wellness Analyzer
          </h1>
          <p className="mt-6 text-primary-foreground/80 text-base sm:text-lg max-w-xl mx-auto leading-relaxed scroll-reveal" style={{ animationDelay: "160ms" }}>
            Analyze your posture, gait, and body constitution with AI. Receive personalized exercises, diet plans, and lifestyle tips — all in minutes.
          </p>
          <Button
            onClick={() => navigate("/signup")}
            size="lg"
            className="mt-10 bg-white text-foreground font-semibold hover:bg-white/90 active:scale-[0.97] transition-all duration-200 shadow-elevated px-8 py-6 text-base rounded-xl scroll-reveal"
            style={{ animationDelay: "240ms" }}
          >
            Start Analysis
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 scroll-reveal">How It Works</h2>
        <p className="text-muted-foreground text-center mb-12 scroll-reveal">Four steps to your personalized wellness plan</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="gradient-card rounded-xl p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300 scroll-reveal"
              style={{ animationDelay: `${i * 100 + 100}ms` }}
            >
              <div className="w-11 h-11 rounded-lg gradient-primary flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-base mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </PageWrapper>
  );
};

export default Landing;
