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
			toast.error("当前浏览器不支持剪贴板功能");
			return false;
		}

		try {
			await navigator.clipboard.writeText(text);
			setCopiedText(text);
			toast.success("已复制到剪贴板");
			return true;
		} catch (error) {
			toast.error("复制失败，请重试或手动复制");
			setCopiedText(null);
			return false;
		}
	};

	return { copiedText, copyFn };
};
