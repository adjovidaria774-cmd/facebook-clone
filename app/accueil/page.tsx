import OnboardingGate from "@/components/OnboardingGate";
import HomeShell from "@/components/HomeShell";

// Désactive la validation « navigation instantanée » de Next.js pour cette route
export const instant = false;

// Page d'accueil : accessible uniquement une fois connecté et confirmé
export default function Home() {
  return (
    <OnboardingGate>
      <HomeShell />
    </OnboardingGate>
  );
}
