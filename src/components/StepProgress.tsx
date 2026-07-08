import { cn } from "@/lib/utils";

const steps = [
  "Welcome",
  "Sign Up",
  "Details",
  "Posture",
  "Gait",
  "Questions",
  "Results",
  "Healing",
];

interface StepProgressProps {
  currentStep: number;
}

const StepProgress = ({ currentStep }: StepProgressProps) => {
  return (
    <div className="w-full px-4 py-3">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between relative">
          {/* Line behind */}
          <div className="absolute top-3 left-0 right-0 h-0.5 bg-border" />
          <div
            className="absolute top-3 left-0 h-0.5 gradient-primary transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
          {steps.map((label, i) => {
            const step = i + 1;
            const isActive = step === currentStep;
            const isDone = step < currentStep;
            return (
              <div key={label} className="relative flex flex-col items-center z-10">
                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold transition-all duration-300",
                    isDone && "gradient-primary text-primary-foreground",
                    isActive && "gradient-primary text-primary-foreground ring-4 ring-primary/20",
                    !isDone && !isActive && "bg-muted text-muted-foreground"
                  )}
                >
                  {isDone ? "✓" : step}
                </div>
                <span
                  className={cn(
                    "text-[9px] mt-1 font-medium hidden sm:block",
                    isActive ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StepProgress;
