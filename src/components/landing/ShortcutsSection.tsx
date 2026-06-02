"use client";

import { motion } from "framer-motion";

const shortcuts = [
	{ keys: ["⌘", "Enter"], label: "Execute query" },
	{ keys: ["⌘", "J"], label: "Toggle output panel" },
	{ keys: ["⌘", "S"], label: "Save preset" },
	{ keys: ["⌘", "Shift", "C"], label: "Copy query" },
	{ keys: ["⌘", "Z"], label: "Undo last rule" },
	{ keys: ["?"], label: "Open shortcuts help" },
];

const containerVariants = {
	hidden: {},
	show: {
		transition: { staggerChildren: 0.07 },
	},
};

const rowVariants = {
	hidden: { opacity: 0, x: -12 },
	show: {
		opacity: 1,
		x: 0,
		transition: { duration: 0.4, ease: "easeOut" as const },
	},
};

export default function ShortcutsSection() {
	return (
		<section className="w-full border-t border-border py-20 px-6">
			<div className="max-w-2xl mx-auto w-full">
				<motion.div
					initial="hidden"
					whileInView="show"
					viewport={{ once: true, margin: "-80px" }}
					variants={containerVariants}
				>
					<motion.div variants={rowVariants} className="text-center mb-10">
						<p className="text-xs font-medium text-text-tertiary uppercase tracking-widest mb-3">
							Keyboard shortcuts
						</p>
						<h2 className="text-2xl md:text-3xl font-semibold text-text-primary tracking-tight">
							Built for keyboard-first workflows
						</h2>
					</motion.div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
						{shortcuts.map(({ keys, label }) => (
							<motion.div
								key={label}
								variants={rowVariants}
								className="flex items-center justify-between px-4 py-3 bg-surface rounded-lg border border-border"
							>
								<span className="text-sm text-text-secondary">{label}</span>
								<div className="flex items-center gap-1 shrink-0">
									{keys.map((k) => (
										<kbd
											key={k}
											className="text-xs text-text-secondary bg-surface-elevated border border-border rounded px-2 py-1 font-mono"
										>
											{k}
										</kbd>
									))}
								</div>
							</motion.div>
						))}
					</div>

					<motion.p
						variants={rowVariants}
						className="text-center text-xs text-text-tertiary mt-4"
					>
						Press{" "}
						<kbd className="text-xs bg-surface-elevated border border-border rounded px-1.5 py-0.5 font-mono">
							?
						</kbd>{" "}
						inside the builder to open the full shortcuts modal.
					</motion.p>
				</motion.div>
			</div>
		</section>
	);
}
