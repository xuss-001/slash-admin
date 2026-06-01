import { t } from "@/locales/i18n";
import { useState } from "react";
import { toast } from "sonner";

type CopiedValue = string | null;
type CopyFn = (text: string) => Promise<boolean>;
type ReturnType = {
	copyFn: CopyFn;
	copiedText: CopiedValue;
};

export const useCopyToClipboard = (): ReturnType => {
	const [copiedText, setCopiedText] = useState<CopiedValue>(null);

	const copyFn: CopyFn = async (text) => {
		if (!navigator?.clipboard) {
			toast.error(t("sys.clipboard.notSupported"));
			return false;
		}

		try {
			await navigator.clipboard.writeText(text);
			setCopiedText(text);
			toast.success(t("sys.clipboard.copied"));
			return true;
		} catch (error) {
			toast.error(t("sys.clipboard.copyFailed"));
			setCopiedText(null);
			return false;
		}
	};

	return { copiedText, copyFn };
};
