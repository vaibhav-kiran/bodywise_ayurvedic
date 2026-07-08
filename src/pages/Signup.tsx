import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StepProgress from "@/components/StepProgress";
import PageWrapper from "@/components/PageWrapper";

const Signup = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <PageWrapper className="bg-muted/40">
      <StepProgress currentStep={2} />
      <div className="flex items-center justify-center min-h-[calc(100vh-60px)] px-4">
        <div className="w-full max-w-md bg-card rounded-2xl shadow-elevated p-8">
          <h2 className="text-2xl font-bold mb-1">Create Your Account</h2>
          <p className="text-muted-foreground text-sm mb-8">Sign up to begin your health analysis</p>
          <div className="space-y-5">
            <div>
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 rounded-xl h-11"
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 rounded-xl h-11"
              />
            </div>
            <Button
              onClick={() => navigate("/details")}
              className="w-full gradient-primary text-primary-foreground h-11 rounded-xl font-semibold active:scale-[0.97] transition-transform"
            >
              Continue
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-6">
            Already have an account? <span className="text-primary font-medium cursor-pointer">Log in</span>
          </p>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Signup;
