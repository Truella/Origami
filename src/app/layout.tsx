import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Providers from "./providers";
import AppShell from "@/components/AppShell";
import LayoutWrapper from "@/components/ui/LayoutWrapper";
import "./globals.css";

export const metadata: Metadata = {
	title: "Origami — Visual Query Builder",
	description: "Build complex database queries visually",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="en"
			className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
			suppressHydrationWarning
		>
			<body className="bg-background text-text-primary font-body min-h-full">
				<Providers>
					<AppShell>
						<LayoutWrapper>{children}</LayoutWrapper>
					</AppShell>
				</Providers>
			</body>
		</html>
	);
}
