import { Icon } from "@/components/icon";
import { useCopyToClipboard } from "@/hooks";
import { t } from "@/locales/i18n";
import { useSettings } from "@/store/settingStore";
import { Button } from "@/ui/button";
import { cn } from "@/utils";
import { useEffect, useState } from "react";
import type { HighlighterCore } from "shiki";
import { createHighlighter } from "shiki/bundle/web";
import { toast } from "sonner";
import type { HighlightCodeProps } from ".";

let highlighterInstance: HighlighterCore | null = null;

export function HighlightCode({ code, options, className, withCopy = true }: HighlightCodeProps) {
	const { copyFn } = useCopyToClipboard();
	const [hovered, setHovered] = useState(false);
	const { themeMode } = useSettings();
	const [isLoading, setIsLoading] = useState(!highlighterInstance);
	const [error, setError] = useState<Error | null>(null);

	useEffect(() => {
		if (highlighterInstance) return;

		let mounted = true;

		async function initHighlighter() {
			try {
				const highlighter = await createHighlighter({
					langs: ["javascript", "typescript", "jsx", "tsx"],
					themes: ["min-dark", "snazzy-light"],
				});
				if (mounted) {
					highlighterInstance = highlighter;
					setIsLoading(false);
				}
			} catch (err) {
				const error = err instanceof Error ? err : new Error("Failed to load code highlighter");
				if (mounted) {
					setError(error);
					setIsLoading(false);
					toast.error(t("sys.code.highlightLoadFailed"));
				}
			}
		}

		initHighlighter();

		return () => {
			mounted = false;
		};
	}, []);

	if (isLoading) {
		return (
			<div className={cn("w-full p-3 rounded-md bg-muted text-muted-foreground", className)}>
			<pre className="whitespace-pre-wrap">
				{code}
			</pre>
		</div>
	);
	}

	if (error) {
		return (
			<div className={cn("w-full p-3 rounded-md bg-destructive/10 text-destructive", className)}>
			<p className="mb-2 font-medium">{t("sys.code.highlightError")}</p>
			<pre className="whitespace-pre-wrap">
				{code}
			</pre>
		</div>
	);
	}

	return (
		<div className={cn("w-full relative group", className)} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
			{withCopy && hovered && (
				<Button variant="outline" size="icon" className="absolute top-2 right-2 bg-accent" onClick={() => copyFn(code)}>
					<Icon icon="eva:copy-fill" size={24} />
				</Button>
			)}
			<div
				// biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
				dangerouslySetInnerHTML={{
					__html: highlighterInstance!.codeToHtml(code, {
						lang: options?.lang || "typescript",
						theme: options?.theme || (themeMode === "dark" ? "min-dark" : "snazzy-light"),
						transformers: [
							{
								pre(node) {
									this.addClassToHast(node, "p-3 rounded-md");
								},
							},
						],
						...options,
					}),
				}}
			/>
		</div>
	);
}
