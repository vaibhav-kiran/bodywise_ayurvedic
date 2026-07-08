import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StepProgress from "@/components/StepProgress";
import PageWrapper from "@/components/PageWrapper";

const UserDetails = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");

  return (
    <PageWrapper className="bg-muted/40">
      <StepProgress currentStep={3} />
      <div className="flex items-center justify-center min-h-[calc(100vh-60px)] px-4">
        <div className="w-full max-w-md bg-card rounded-2xl shadow-elevated p-8">
          <h2 className="text-2xl font-bold mb-1">Your Details</h2>
          <p className="text-muted-foreground text-sm mb-8">Tell us a bit about yourself</p>
          <div className="space-y-5">
            <div>
              <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
              <Input id="name" placeholder="Alex Morgan" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 rounded-xl h-11" />
            </div>
            <div>
              <Label htmlFor="age" className="text-sm font-medium">Age</Label>
              <Input id="age" type="number" placeholder="28" value={age} onChange={(e) => setAge(e.target.value)} className="mt-1.5 rounded-xl h-11" />
            </div>
            <div>
              <Label className="text-sm font-medium">Gender (optional)</Label>
              <Select>
                <SelectTrigger className="mt-1.5 rounded-xl h-11">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer-not">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => navigate("/posture")} className="w-full gradient-primary text-primary-foreground h-11 rounded-xl font-semibold active:scale-[0.97] transition-transform">
              Take Test
            </Button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default UserDetails;
