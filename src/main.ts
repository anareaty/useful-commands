import { 
	App, 
	SuggestModal, 
	Notice, 
	Plugin, 
	PluginSettingTab, 
	Setting, 
	TFile, 
	MarkdownView,
	Editor,
	MarkdownFileInfo
} from 'obsidian';
import { registerCommands } from './commands';
import { registerEvents } from './events';
import { installCommandPalletesPatch } from './patches';

// Remember to rename these classes and interfaces!

interface UsefulCommandsSettings {
	mySetting: string;
}

const DEFAULT_SETTINGS: UsefulCommandsSettings = {
	mySetting: 'default'
}

export default class UsefulCommands extends Plugin {
	//@ts-ignore
	settings: UsefulCommandsSettings;
	uninstallCommandPalletesPatch: any

	async onload() {
		await this.loadSettings();

		registerEvents(this)
		registerCommands(this)
		installCommandPalletesPatch(this)

	}

	onunload() {
		if (this.uninstallCommandPalletesPatch) {
			this.uninstallCommandPalletesPatch()
		}
		
	}



	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}



