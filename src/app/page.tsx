import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorks from "@/components/landing/HowItWorks";
import ShortcutsSection from "@/components/landing/ShortcutsSection";
import FinalCTA from "@/components/landing/FinalCTA";
import LandingFooter from "@/components/landing/LandingFooter";

export default function LandingPage() {
	return (
		<div className="min-h-screen bg-background flex flex-col overflow-x-hidden">
			<LandingNav />
			<HeroSection />
			<HowItWorks />
			<ShortcutsSection />
			<FinalCTA />
			<LandingFooter />
		</div>
	);
}
