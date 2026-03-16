import { MarkdownView, Plugin, TFile, WorkspaceLeaf } from "obsidian";

export default class InlineTitleShowWeekdayPlugin extends Plugin {
	async onload() {
		console.log("inline-title-show-weekday: loaded");

		// ワークスペースのレイアウト完了後に初回反映
		this.app.workspace.onLayoutReady(() => {
			this.updateActiveLeaf();
		});

		// ノートを開いた時
		this.registerEvent(
			this.app.workspace.on("file-open", () => {
				this.updateActiveLeaf();
			})
		);

		// アクティブペインが変わった時
		this.registerEvent(
			this.app.workspace.on("active-leaf-change", () => {
				this.updateActiveLeaf();
			})
		);

		// レイアウト変化後にも再反映
		this.registerEvent(
			this.app.workspace.on("layout-change", () => {
				this.updateActiveLeaf();
			})
		);
	}

	onunload() {
		document
			.querySelectorAll<HTMLElement>(".inline-title[data-weekday]")
			.forEach((el) => el.removeAttribute("data-weekday"));
	}

	private updateActiveLeaf() {
		const leaf = this.app.workspace.getMostRecentLeaf();
		if (!leaf) return;
		this.updateLeafTitle(leaf);
	}

	private updateLeafTitle(leaf: WorkspaceLeaf) {
		const view = leaf.view;
		if (!(view instanceof MarkdownView)) return;

		const file = view.file;
		if (!file) return;

		const container = view.containerEl;
		if (!container) return;

		const inlineTitle = container.querySelector(".inline-title");
		if (!(inlineTitle instanceof HTMLElement)) return;

		// 毎回いったん消す
		inlineTitle.removeAttribute("data-weekday");

		// まずは「Daily Notes フォルダ」縛りなしで、
		// YYYY-MM-DD 形式のファイル名ならすべて対象にする
		if (!this.isDateNamedNote(file)) return;

		const weekday = this.getJapaneseWeekdayFromFileName(file.basename);
		if (!weekday) return;

		inlineTitle.setAttribute("data-weekday", `(${weekday})`);
	}

	private isDateNamedNote(file: TFile): boolean {
		return /^\d{4}-\d{2}-\d{2}$/.test(file.basename);
	}

	private getJapaneseWeekdayFromFileName(baseName: string): string | null {
		const m = baseName.match(/^(\d{4})-(\d{2})-(\d{2})$/);
		if (!m) return null;

		const y = Number(m[1]);
		const mo = Number(m[2]) - 1;
		const d = Number(m[3]);

		const date = new Date(y, mo, d);
		if (Number.isNaN(date.getTime())) return null;

		const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
		return weekdays[date.getDay()] ?? null;
	}
}
